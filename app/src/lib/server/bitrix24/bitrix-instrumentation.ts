import { SpanStatusCode, trace } from '@opentelemetry/api';
import { logger } from '$lib/server/logger';

const bitrixLog = logger.child({ component: 'bitrix24' });
const tracer = trace.getTracer('belledar');

const BITRIX_ERR_MSG_MAX = 256;

function truncateMessage(text: string, max = BITRIX_ERR_MSG_MAX): string {
	if (text.length <= max) return text;
	return text.slice(0, max);
}

function extractHttpStatus(error: unknown): number | undefined {
	let current: unknown = error;
	const seen = new Set<unknown>();
	while (current && typeof current === 'object' && !seen.has(current)) {
		seen.add(current);
		const status = (current as { status?: unknown }).status;
		if (typeof status === 'number' && Number.isFinite(status)) {
			return status;
		}
		current = (current as { cause?: unknown }).cause;
	}
	return undefined;
}

function extractBitrixCode(error: unknown): string | undefined {
	let current: unknown = error;
	const seen = new Set<unknown>();
	while (current && typeof current === 'object' && !seen.has(current)) {
		seen.add(current);
		const code = (current as { code?: unknown }).code;
		if (typeof code === 'string') {
			return code;
		}
		current = (current as { cause?: unknown }).cause;
	}
	return undefined;
}

function errorMessage(error: unknown): string {
	if (error instanceof Error) {
		return error.message;
	}
	return String(error);
}

function isLikelyNetworkError(error: unknown): boolean {
	if (!(error instanceof Error)) {
		return false;
	}
	const m = error.message.toLowerCase();
	if (error.name === 'TypeError' && m.includes('fetch')) {
		return true;
	}
	if (
		m.includes('network') ||
		m.includes('econnrefused') ||
		m.includes('enotfound') ||
		m.includes('etimedout') ||
		m.includes('socket')
	) {
		return true;
	}
	const cause = error.cause;
	if (cause !== undefined && cause !== null) {
		return isLikelyNetworkError(cause);
	}
	return false;
}

type BitrixOutcome = 'success' | 'client_error' | 'server_error' | 'network_error';

function mapBitrixFailure(error: unknown): {
	outcome: Exclude<BitrixOutcome, 'success'>;
	httpStatus?: number;
	bitrix_error: { code?: string; message: string };
} {
	const httpStatus = extractHttpStatus(error);
	const rawMessage = errorMessage(error);
	const message = truncateMessage(rawMessage);
	const code = extractBitrixCode(error);

	if (httpStatus !== undefined) {
		if (httpStatus >= 400 && httpStatus < 500) {
			return {
				outcome: 'client_error',
				httpStatus,
				bitrix_error: { ...(code !== undefined ? { code } : {}), message }
			};
		}
		if (httpStatus >= 500) {
			return {
				outcome: 'server_error',
				httpStatus,
				bitrix_error: { ...(code !== undefined ? { code } : {}), message }
			};
		}
	}

	if (isLikelyNetworkError(error)) {
		return {
			outcome: 'network_error',
			bitrix_error: { ...(code !== undefined ? { code } : {}), message }
		};
	}

	return {
		outcome: 'server_error',
		...(httpStatus !== undefined ? { httpStatus } : {}),
		bitrix_error: { ...(code !== undefined ? { code } : {}), message }
	};
}

export async function withBitrixSpan<T>(
	method: string,
	mock: boolean,
	fn: () => Promise<T>
): Promise<T> {
	return tracer.startActiveSpan('bitrix24.call', async (span) => {
		span.setAttribute('bitrix.method', method);
		if (mock) {
			span.setAttribute('mock', true);
		}
		const started = Date.now();
		try {
			const result = await fn();
			const duration_ms = Date.now() - started;
			span.setAttribute('bitrix.outcome', 'success');
			if (mock) {
				bitrixLog.info(
					{ method, duration_ms, outcome: 'success' as const, mock: true },
					'bitrix_request'
				);
			} else {
				bitrixLog.info({ method, duration_ms, outcome: 'success' as const }, 'bitrix_request');
			}
			return result;
		} catch (error: unknown) {
			const duration_ms = Date.now() - started;
			const mapped = mapBitrixFailure(error);
			if (mapped.httpStatus !== undefined) {
				span.setAttribute('http.status_code', mapped.httpStatus);
			}
			span.setAttribute('bitrix.outcome', mapped.outcome);
			span.setStatus({ code: SpanStatusCode.ERROR, message: mapped.bitrix_error.message });
			span.recordException(error instanceof Error ? error : new Error(String(error)));
			bitrixLog.error(
				{
					method,
					duration_ms,
					outcome: mapped.outcome,
					...(mapped.httpStatus !== undefined ? { http_status: mapped.httpStatus } : {}),
					bitrix_error: mapped.bitrix_error
				},
				'bitrix_request_error'
			);
			throw error;
		}
	});
}
