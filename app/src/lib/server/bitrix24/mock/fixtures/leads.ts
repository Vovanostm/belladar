import type { CreateLeadParams } from '../../leads';

export function generateMockLead(params: CreateLeadParams) {
	const leadId = Math.random().toString(36).substring(2, 11).toUpperCase();
	
	return {
		result: leadId,
		lead: {
			ID: leadId,
			TITLE: `Заявка с сайта: ${params.name}`,
			NAME: params.name,
			PHONE: [{ VALUE: params.phone, VALUE_TYPE: 'WORK' }],
			EMAIL: params.email ? [{ VALUE: params.email, VALUE_TYPE: 'WORK' }] : [],
			COMMENTS: params.comments || '',
			SOURCE_ID: 'WEB',
			STATUS_ID: 'NEW',
			DATE_CREATE: new Date().toISOString()
		}
	};
}
