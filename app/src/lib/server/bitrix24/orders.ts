import type { BitrixCallMethod } from './catalog';

export interface OrderItem {
	productId: string;
	quantity: number;
	price: number;
}

export interface CreateOrderParams {
	items: OrderItem[];
	address: string;
	phone: string;
	email?: string;
}

export function createOrdersSlice(callMethod: BitrixCallMethod) {
	return {
		async createOrder(params: CreateOrderParams) {
			const { items, address, phone, email } = params;

			const response = (await callMethod('sale.order.add', {
				LID: 's1',
				PERSON_TYPE_ID: 1,
				USER_ID: null,
				BASKET_ITEMS: items.map((item) => ({
					PRODUCT_ID: item.productId,
					QUANTITY: item.quantity,
					PRICE: item.price,
					CURRENCY: 'USD'
				})),
				PROPERTIES: {
					ADDRESS: address,
					PHONE: phone,
					EMAIL: email || ''
				}
			})) as unknown as {
				result: {
					order: {
						ID: string;
						STATUS_ID: string;
						DATE_INSERT: string;
					};
				};
			};

			return {
				id: response.result.order.ID,
				statusId: response.result.order.STATUS_ID,
				dateInsert: response.result.order.DATE_INSERT
			};
		},

		async getOrderStatus(orderId: string) {
			const response = (await callMethod('sale.order.get', {
				ID: orderId
			})) as unknown as {
				result: {
					order: {
						ID: string;
						STATUS_ID: string;
						PRICE: string;
						DATE_INSERT: string;
					};
				};
			};

			const order = response.result.order;

			return {
				id: order.ID,
				status: order.STATUS_ID,
				price: parseFloat(order.PRICE),
				dateInsert: order.DATE_INSERT
			};
		}
	};
}
