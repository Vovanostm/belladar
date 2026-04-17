#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { B24Hook } from '@bitrix24/b24jssdk';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

function unwrap(raw) {
	if (raw === null || typeof raw !== 'object') return raw;
	if ('_data' in raw && raw._data && typeof raw._data === 'object' && 'result' in raw._data) {
		return raw._data.result;
	}
	if ('result' in raw) return raw.result;
	return raw;
}

const webhookUrl = (process.env.BITRIX24_WEBHOOK_URL ?? '').trim();
if (!webhookUrl) {
	console.error('BITRIX24_WEBHOOK_URL is not set in app/.env');
	process.exit(1);
}

const sdk = B24Hook.fromWebhookUrl(webhookUrl);

async function main() {
	const stamp = new Date().toISOString();
	const name = 'Belledar smoke test';
	const phone = '+70000000000';
	const email = 'smoke-test@example.invalid';
	const comments = `Automated lead smoke ${stamp}. Safe to delete in CRM.`;

	try {
		try {
			const host = new URL(webhookUrl).hostname;
			console.log('Webhook host:', host);
		} catch {
			console.log('Webhook URL shape invalid');
			process.exit(1);
		}

		const raw = await sdk.callMethod('crm.lead.add', {
			fields: {
				TITLE: `Website inquiry: ${name}`,
				NAME: name,
				PHONE: [{ VALUE: phone, VALUE_TYPE: 'WORK' }],
				EMAIL: [{ VALUE: email, VALUE_TYPE: 'WORK' }],
				COMMENTS: comments,
				SOURCE_ID: 'WEB',
				STATUS_ID: 'NEW'
			}
		});

		const id = unwrap(raw);
		if (id == null || id === '') {
			console.error('crm.lead.add: empty result', typeof raw === 'object' ? Object.keys(raw) : raw);
			process.exit(1);
		}

		console.log('crm.lead.add OK, lead id:', String(id));

		const rawGet = await sdk.callMethod('crm.lead.get', { id });
		const getPayload = unwrap(rawGet);
		const lead = getPayload?.result ?? getPayload;
		const title = lead?.TITLE ?? lead?.title;
		if (title) {
			console.log('crm.lead.get TITLE:', title);
		} else {
			console.log('crm.lead.get: lead loaded (no TITLE in parsed payload)');
		}
	} catch (e) {
		const msg = e?.message ?? String(e);
		console.error('Lead smoke failed:', msg);
		process.exit(1);
	}
}

main();
