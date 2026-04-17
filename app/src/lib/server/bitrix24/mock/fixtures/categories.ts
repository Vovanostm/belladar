import type { BitrixSection } from '../../types';

export const mockCategories: BitrixSection[] = [
	{
		ID: '1',
		NAME: 'Мебель',
		IBLOCK_SECTION_ID: null,
		ACTIVE: 'Y',
		CODE: 'furniture',
		DETAIL_PICTURE: { ID: '501', SRC: '/images/catalog/product-1.png' }
	},
	{ ID: '2', NAME: 'Декор', IBLOCK_SECTION_ID: null, ACTIVE: 'Y', CODE: 'decor' },
	{ ID: '3', NAME: 'Освещение', IBLOCK_SECTION_ID: null, ACTIVE: 'Y', CODE: 'lighting' },
	{ ID: '40', NAME: 'Кофе', IBLOCK_SECTION_ID: null, ACTIVE: 'Y', CODE: 'coffee' },
	{ ID: '41', NAME: 'Косметика', IBLOCK_SECTION_ID: null, ACTIVE: 'Y', CODE: 'cosmetics' },
	{ ID: '42', NAME: 'Ароматы', IBLOCK_SECTION_ID: null, ACTIVE: 'Y', CODE: 'fragrances' },
	{ ID: '43', NAME: 'Посуда', IBLOCK_SECTION_ID: null, ACTIVE: 'Y', CODE: 'tableware' },
	{ ID: '44', NAME: 'Для ремонта', IBLOCK_SECTION_ID: null, ACTIVE: 'Y', CODE: 'repair' },

	{ ID: '11', NAME: 'Стулья', IBLOCK_SECTION_ID: '1', ACTIVE: 'Y' },
	{ ID: '12', NAME: 'Столы', IBLOCK_SECTION_ID: '1', ACTIVE: 'Y' },
	{ ID: '13', NAME: 'Диваны', IBLOCK_SECTION_ID: '1', ACTIVE: 'Y' },
	{ ID: '14', NAME: 'Шкафы', IBLOCK_SECTION_ID: '1', ACTIVE: 'Y' },
	{ ID: '15', NAME: 'Кровати', IBLOCK_SECTION_ID: '1', ACTIVE: 'Y' },

	{ ID: '21', NAME: 'Подушки', IBLOCK_SECTION_ID: '2', ACTIVE: 'Y' },
	{ ID: '22', NAME: 'Пледы', IBLOCK_SECTION_ID: '2', ACTIVE: 'Y' },
	{ ID: '23', NAME: 'Вазы', IBLOCK_SECTION_ID: '2', ACTIVE: 'Y' },

	{ ID: '31', NAME: 'Люстры', IBLOCK_SECTION_ID: '3', ACTIVE: 'Y' },
	{ ID: '32', NAME: 'Торшеры', IBLOCK_SECTION_ID: '3', ACTIVE: 'Y' }
];
