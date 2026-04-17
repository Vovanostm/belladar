import { randomUUID } from 'node:crypto';
import { trace } from '@opentelemetry/api';
import { isHttpError, type Handle, type HandleServerError } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { buildSafeQueryString } from '$lib/server/http-log';
import { logger } from '$lib/server/logger';
import { createBitrixRepository } from '$lib/server/bitrix24/create-bitrix-repository';

function activeTraceId(): string | undefined {
	const sc = trace.getActiveSpan()?.spanContext();
	if (!sc?.traceId || sc.traceId === '00000000000000000000000000000000') return undefined;
	return sc.traceId;
}

export const handle: Handle = async ({ event, resolve }) => {
	const requestId = event.request.headers.get('x-request-id')?.trim() || randomUUID();
	event.locals.requestId = requestId;
	event.locals.bitrix = createBitrixRepository(env);
	const traceId = activeTraceId();
	event.locals.log = logger.child({
		requestId,
		...(traceId ? { trace_id: traceId } : {})
	});

	const start = performance.now();
	const response = await resolve(event);
	const ms = Math.round(performance.now() - start);

	const querySafe = buildSafeQueryString(event.url.searchParams);
	event.locals.log.info({
		msg: 'http_request',
		method: event.request.method,
		path: event.url.pathname,
		...(querySafe ? { query_safe: querySafe } : {}),
		status: response.status,
		ms
	});

	response.headers.set('x-request-id', requestId);
	return response;
};

export const handleError: HandleServerError = ({ error, event }) => {
	const requestId = event.locals.requestId ?? 'unknown';
	const traceId = activeTraceId();
	const base = { requestId, path: event.url.pathname, ...(traceId ? { trace_id: traceId } : {}) };
	if (isHttpError(error)) {
		const body = error.body;
		const message =
			typeof body === 'object' && body !== null && 'message' in body
				? String((body as { message: unknown }).message)
				: `HTTP ${error.status}`;
		if (error.status >= 500) {
			logger.error({ ...base, status: error.status }, message);
		}
		return { message };
	}
	const err = error instanceof Error ? error : new Error(String(error));
	logger.error({ ...base, err }, err.message || 'unhandled_error');
	return { message: 'Internal error' };
};
