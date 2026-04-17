const CYRILLIC_MAP: Record<string, string> = {
	а: 'a',
	б: 'b',
	в: 'v',
	г: 'g',
	д: 'd',
	е: 'e',
	ё: 'e',
	ж: 'zh',
	з: 'z',
	и: 'i',
	й: 'y',
	к: 'k',
	л: 'l',
	м: 'm',
	н: 'n',
	о: 'o',
	п: 'p',
	р: 'r',
	с: 's',
	т: 't',
	у: 'u',
	ф: 'f',
	х: 'h',
	ц: 'ts',
	ч: 'ch',
	ш: 'sh',
	щ: 'sch',
	ъ: '',
	ы: 'y',
	ь: '',
	э: 'e',
	ю: 'yu',
	я: 'ya',
	і: 'i',
	ї: 'yi',
	є: 'ye',
	ґ: 'g'
};

export function transliterateRu(text: string): string {
	let out = '';
	for (const ch of text) {
		const lower = ch.toLowerCase();
		const mapped = CYRILLIC_MAP[lower];
		out += mapped !== undefined ? mapped : ch;
	}
	return out;
}

export function slugify(text: string): string {
	const base = transliterateRu(text).toLowerCase();
	return base.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
}
