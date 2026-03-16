import { callMethod } from './client';

export interface CreateLeadParams {
	name: string;
	phone: string;
	email?: string;
	comments?: string;
}

export interface Lead {
	id: string;
	title: string;
	name: string;
	statusId: string;
	dateCreate: string;
}

export async function createLead(params: CreateLeadParams): Promise<Lead> {
	const { name, phone, email, comments } = params;

	const response = (await callMethod('crm.lead.add', {
		fields: {
			TITLE: `Заявка с сайта: ${name}`,
			NAME: name,
			PHONE: [{ VALUE: phone, VALUE_TYPE: 'WORK' }],
			EMAIL: email ? [{ VALUE: email, VALUE_TYPE: 'WORK' }] : [],
			COMMENTS: comments || '',
			SOURCE_ID: 'WEB',
			STATUS_ID: 'NEW'
		}
	})) as unknown as {
		result: string;
	};

	return {
		id: response.result,
		title: `Заявка с сайта: ${name}`,
		name,
		statusId: 'NEW',
		dateCreate: new Date().toISOString()
	};
}
