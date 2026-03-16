import type { BitrixSection } from '../../types';

export const mockCategories: BitrixSection[] = [
	// Top-level categories
	{ ID: '1', NAME: 'Мебель', IBLOCK_SECTION_ID: null, ACTIVE: 'Y' },
	{ ID: '2', NAME: 'Декор', IBLOCK_SECTION_ID: null, ACTIVE: 'Y' },
	{ ID: '3', NAME: 'Освещение', IBLOCK_SECTION_ID: null, ACTIVE: 'Y' },

	// Furniture subcategories
	{ ID: '11', NAME: 'Стулья', IBLOCK_SECTION_ID: '1', ACTIVE: 'Y' },
	{ ID: '12', NAME: 'Столы', IBLOCK_SECTION_ID: '1', ACTIVE: 'Y' },
	{ ID: '13', NAME: 'Диваны', IBLOCK_SECTION_ID: '1', ACTIVE: 'Y' },
	{ ID: '14', NAME: 'Шкафы', IBLOCK_SECTION_ID: '1', ACTIVE: 'Y' },
	{ ID: '15', NAME: 'Кровати', IBLOCK_SECTION_ID: '1', ACTIVE: 'Y' },

	// Decor subcategories
	{ ID: '21', NAME: 'Подушки', IBLOCK_SECTION_ID: '2', ACTIVE: 'Y' },
	{ ID: '22', NAME: 'Пледы', IBLOCK_SECTION_ID: '2', ACTIVE: 'Y' },
	{ ID: '23', NAME: 'Вазы', IBLOCK_SECTION_ID: '2', ACTIVE: 'Y' },

	// Lighting subcategories
	{ ID: '31', NAME: 'Люстры', IBLOCK_SECTION_ID: '3', ACTIVE: 'Y' },
	{ ID: '32', NAME: 'Торшеры', IBLOCK_SECTION_ID: '3', ACTIVE: 'Y' }
];
