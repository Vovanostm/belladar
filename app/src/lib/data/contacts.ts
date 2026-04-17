interface ContactData {
	phones: { display: string; tel: string }[];
	email: string;
	address: { full: string; city: string; street: string };
	hours: string;
	company: string;
	map: { lng: number; lat: number; zoom: number };
}

export const contactData: ContactData = {
	phones: [
		{ display: '8 (985) 923 90 39', tel: '+79859239039' },
		{ display: '8 (495) 923 90 39', tel: '+74959239039' }
	],
	email: 'mail@mail.ru',
	address: {
		full: 'Москва, Винницкая, дом 8, корпус 3',
		city: 'Москва',
		street: 'Винницкая, дом 8, корпус 3'
	},
	hours: 'С 11:00 до 20:00',
	company: 'BELLEDAR',
	map: { lng: 37.493057, lat: 55.701425, zoom: 17 }
};
