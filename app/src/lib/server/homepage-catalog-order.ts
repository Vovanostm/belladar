export const HOMEPAGE_CATALOG_ROOT_ORDER = [
	'Тумбы',
	'Столы',
	'Диваны',
	'Шкафы',
	'Стулья',
	'Кресла',
	'Кровати',
	'Для ванной',
	'Прочее'
] as const;

const ORDER_INDEX = new Map(
	HOMEPAGE_CATALOG_ROOT_ORDER.map((label, index) => [label.trim().toLowerCase(), index])
);

function normName(name: string): string {
	return name.trim().toLowerCase();
}

export function sortHomepageCatalogRoots<T extends { name: string }>(tiles: T[]): T[] {
	const known: T[] = [];
	const unknown: T[] = [];
	for (const t of tiles) {
		if (ORDER_INDEX.has(normName(t.name))) known.push(t);
		else unknown.push(t);
	}
	known.sort((a, b) => {
		const ia = ORDER_INDEX.get(normName(a.name)) ?? 0;
		const ib = ORDER_INDEX.get(normName(b.name)) ?? 0;
		return ia - ib;
	});
	unknown.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
	return [...known, ...unknown];
}
