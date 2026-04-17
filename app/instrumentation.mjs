import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';

const base =
	process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.replace(/\/$/, '') || '';
const tracesUrl =
	process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
	(base ? `${base}/v1/traces` : '');

if (tracesUrl) {
	const sdk = new NodeSDK({
		resource: resourceFromAttributes({
			[ATTR_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME || 'belledar-web'
		}),
		traceExporter: new OTLPTraceExporter({ url: tracesUrl }),
		instrumentations: [
			getNodeAutoInstrumentations({
				'@opentelemetry/instrumentation-fs': { enabled: false }
			})
		]
	});
	sdk.start();

	let shuttingDown = false;
	const shutdown = async () => {
		if (shuttingDown) return;
		shuttingDown = true;
		try {
			await sdk.shutdown();
		} catch {
			/* ignore */
		}
	};

	const onSignal = () => {
		void shutdown().finally(() => process.exit(0));
	};
	process.on('SIGTERM', onSignal);
	process.on('SIGINT', onSignal);
}
