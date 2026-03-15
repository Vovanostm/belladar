import type { BitrixProduct } from '../../types';

const createProduct = (
	id: string,
	name: string,
	price: string,
	sectionId: string,
	imageId: string,
	brand: string = 'Generic',
	color: string = 'Разноцветный',
	tags: string[] = []
): BitrixProduct => ({
	ID: id,
	NAME: name,
	PRICE: price,
	SECTION_ID: sectionId,
	ACTIVE: 'Y',
	DETAIL_PICTURE: {
		ID: imageId,
		SRC: `/images/products/${imageId}.jpg`
	},
	DETAIL_TEXT: `Описание товара: ${name}. Высокое качество, современный дизайн.`,
	QUANTITY: String(Math.floor(Math.random() * 50) + 1),
	PROPERTY_BRAND: brand,
	PROPERTY_COLOR: color,
	PROPERTY_TAGS: tags,
	SORT: Math.floor(Math.random() * 1000)
});

export const mockProducts: BitrixProduct[] = [
	// Chairs (SECTION_ID: 11) - 15 items
	createProduct(
		'101',
		'Современный деревянный стул "Скандинавия"',
		'15000',
		'11',
		'chair-01',
		'IKEA',
		'Белый',
		['Новинка']
	),
	createProduct(
		'102',
		'Металлический барный стул',
		'12000',
		'11',
		'chair-02',
		'Vittorio Grifoni',
		'Черный',
		['Хит']
	),
	createProduct(
		'103',
		'Офисное кресло с подлокотниками',
		'28000',
		'11',
		'chair-03',
		'Herman Miller',
		'Серый',
		[]
	),
	createProduct(
		'104',
		'Складной стул для пикника',
		'3500',
		'11',
		'chair-04',
		'Generic',
		'Зеленый',
		['Скидка']
	),
	createProduct(
		'105',
		'Стул из ротанга "Тропики"',
		'18000',
		'11',
		'chair-05',
		'Zara Home',
		'Бежевый',
		['Новинка']
	),
	createProduct('106', 'Детский стул с регулировкой', '8500', '11', 'chair-06'),
	createProduct('107', 'Кресло-качалка деревянное', '32000', '11', 'chair-07'),
	createProduct('108', 'Барный стул с велюровой обивкой', '14500', '11', 'chair-08'),
	createProduct('109', 'Стул для столовой классический', '11000', '11', 'chair-09'),
	createProduct('110', 'Игровое кресло с LED подсветкой', '35000', '11', 'chair-10'),
	createProduct('111', 'Стул-трансформер 2-в-1', '22000', '11', 'chair-11'),
	createProduct('112', 'Пластиковый стул для террасы', '4200', '11', 'chair-12'),
	createProduct('113', 'Кресло директора кожаное', '45000', '11', 'chair-13'),
	createProduct('114', 'Стул с мягкой спинкой серый', '9800', '11', 'chair-14'),
	createProduct('115', 'Табурет деревянный круглый', '2500', '11', 'chair-15'),

	// Tables (SECTION_ID: 12) - 12 items
	createProduct('201', 'Обеденный стол из дуба', '45000', '12', 'table-01'),
	createProduct('202', 'Журнальный столик стеклянный', '18000', '12', 'table-02'),
	createProduct('203', 'Рабочий стол с ящиками', '32000', '12', 'table-03'),
	createProduct('204', 'Раскладной стол-трансформер', '55000', '12', 'table-04'),
	createProduct('205', 'Консольный столик в прихожую', '15000', '12', 'table-05'),
	createProduct('206', 'Компьютерный стол угловой', '28000', '12', 'table-06'),
	createProduct('207', 'Стол для переговоров на 12 человек', '85000', '12', 'table-07'),
	createProduct('208', 'Туалетный столик с зеркалом', '38000', '12', 'table-08'),
	createProduct('209', 'Детский письменный стол', '16500', '12', 'table-09'),
	createProduct('210', 'Складной стол для пикника', '8900', '12', 'table-10'),
	createProduct('211', 'Барная стойка с полками', '42000', '12', 'table-11'),
	createProduct('212', 'Столик-поднос на колесиках', '12500', '12', 'table-12'),

	// Sofas (SECTION_ID: 13) - 10 items
	createProduct('301', 'Угловой диван "Комфорт"', '89000', '13', 'sofa-01'),
	createProduct('302', 'Двухместный диван велюровый', '52000', '13', 'sofa-02'),
	createProduct('303', 'Диван-кровать с ящиком', '68000', '13', 'sofa-03'),
	createProduct('304', 'Модульный диван 4 секции', '125000', '13', 'sofa-04'),
	createProduct('305', 'Прямой диван "Лофт"', '65000', '13', 'sofa-05'),
	createProduct('306', 'Диван честерфилд кожаный', '150000', '13', 'sofa-06'),
	createProduct('307', 'Компактный диван для кухни', '35000', '13', 'sofa-07'),
	createProduct('308', 'П-образный диван угловой', '110000', '13', 'sofa-08'),
	createProduct('309', 'Диван скандинавский стиль', '72000', '13', 'sofa-09'),
	createProduct('310', 'Раскладной диван-еврокнижка', '48000', '13', 'sofa-10'),

	// Cabinets (SECTION_ID: 14) - 8 items
	createProduct('401', 'Книжный шкаф "Библиотека"', '35000', '14', 'cabinet-01'),
	createProduct('402', 'Платяной шкаф-купе 3 двери', '68000', '14', 'cabinet-02'),
	createProduct('403', 'Шкаф для посуды со стеклом', '42000', '14', 'cabinet-03'),
	createProduct('404', 'Угловой шкаф в прихожую', '38000', '14', 'cabinet-04'),
	createProduct('405', 'Шкаф-витрина для коллекций', '28000', '14', 'cabinet-05'),
	createProduct('406', 'Модульная система хранения', '75000', '14', 'cabinet-06'),
	createProduct('407', 'Шкаф для обуви узкий', '15000', '14', 'cabinet-07'),
	createProduct('408', 'Гардеробная система полная', '95000', '14', 'cabinet-08'),

	// Beds (SECTION_ID: 15) - 6 items
	createProduct('501', 'Двуспальная кровать "Сон"', '55000', '15', 'bed-01'),
	createProduct('502', 'Односпальная кровать металл', '28000', '15', 'bed-02'),
	createProduct('503', 'Кровать-чердак с рабочей зоной', '48000', '15', 'bed-03'),
	createProduct('504', 'Кровать king-size с подъемником', '85000', '15', 'bed-04'),
	createProduct('505', 'Детская кровать-машинка', '32000', '15', 'bed-05'),
	createProduct('506', 'Кровать с мягким изголовьем', '62000', '15', 'bed-06'),

	// Pillows (SECTION_ID: 21) - 8 items
	createProduct('601', 'Декоративная подушка велюр', '2500', '21', 'pillow-01'),
	createProduct('602', 'Подушка с геометрическим узором', '1800', '21', 'pillow-02'),
	createProduct('603', 'Набор подушек 3 шт (40×40)', '4500', '21', 'pillow-03'),
	createProduct('604', 'Подушка с бахромой бохо', '3200', '21', 'pillow-04'),
	createProduct('605', 'Ортопедическая подушка', '4800', '21', 'pillow-05'),
	createProduct('606', 'Подушка из льна натуральная', '2200', '21', 'pillow-06'),
	createProduct('607', 'Подушка-валик для дивана', '1500', '21', 'pillow-07'),
	createProduct('608', 'Подушка с вышивкой ручной', '5500', '21', 'pillow-08'),

	// Blankets (SECTION_ID: 22) - 6 items
	createProduct('701', 'Плед вязаный крупной вязкой', '8500', '22', 'blanket-01'),
	createProduct('702', 'Плед флисовый 150×200', '3200', '22', 'blanket-02'),
	createProduct('703', 'Шерстяной плед шотландка', '12000', '22', 'blanket-03'),
	createProduct('704', 'Плед-покрывало стеганый', '6800', '22', 'blanket-04'),
	createProduct('705', 'Плед из искусственного меха', '9500', '22', 'blanket-05'),
	createProduct('706', 'Детский плед с игрушкой', '4200', '22', 'blanket-06'),

	// Vases (SECTION_ID: 23) - 5 items
	createProduct('801', 'Ваза керамическая высокая', '4500', '23', 'vase-01'),
	createProduct('802', 'Стеклянная ваза для цветов', '2800', '23', 'vase-02'),
	createProduct('803', 'Набор ваз 3 шт разные размеры', '6500', '23', 'vase-03'),
	createProduct('804', 'Ваза ручной работы глина', '8900', '23', 'vase-04'),
	createProduct('805', 'Ваза минимализм бетон', '5200', '23', 'vase-05'),

	// Chandeliers (SECTION_ID: 31) - 4 items
	createProduct('901', 'Люстра хрустальная классика', '45000', '31', 'chandelier-01'),
	createProduct('902', 'Люстра лофт с лампами Эдисона', '28000', '31', 'chandelier-02'),
	createProduct('903', 'Современная светодиодная люстра', '32000', '31', 'chandelier-03'),
	createProduct('904', 'Люстра-паук на 8 ламп', '38000', '31', 'chandelier-04'),

	// Floor Lamps (SECTION_ID: 32) - 4 items
	createProduct('1001', 'Торшер с абажуром тканевый', '12000', '32', 'floor-lamp-01'),
	createProduct('1002', 'Торшер-треножник деревянный', '15000', '32', 'floor-lamp-02'),
	createProduct('1003', 'Торшер с диммером LED', '18500', '32', 'floor-lamp-03'),
	createProduct('1004', 'Торшер для чтения с кронштейном', '9800', '32', 'floor-lamp-04')
];
