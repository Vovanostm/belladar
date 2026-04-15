function resolveIncomingWebhookBase(env: {
	BITRIX24_WEBHOOK_URL?: string;
	BITRIX24_INCOMING_WEBHOOK_URL?: string;
}): string {
	const primary = env.BITRIX24_WEBHOOK_URL;
	if (typeof primary === 'string' && primary.trim() !== '') return primary.trim();
	const alias = env.BITRIX24_INCOMING_WEBHOOK_URL;
	if (typeof alias === 'string' && alias.trim() !== '') return alias.trim();
	return '';
}

export type BitrixPublicEnv = {
	BITRIX24_PUBLIC_ORIGIN?: string;
	BITRIX24_WEBHOOK_URL?: string;
	BITRIX24_INCOMING_WEBHOOK_URL?: string;
	BITRIX24_MEDIA_PROXY?: string;
};

export type PictureDelivery = {
	publicOrigin: string | null;
	useMediaProxy: boolean;
};

export function resolveBitrixPublicOrigin(env: BitrixPublicEnv): string | null {
	const explicit = env.BITRIX24_PUBLIC_ORIGIN?.trim();
	if (explicit) return explicit.replace(/\/$/, '');
	const base = resolveIncomingWebhookBase(env);
	if (!base) return null;
	try {
		return new URL(base).origin;
	} catch {
		return null;
	}
}

export function isBitrixMediaProxyEnabled(env: BitrixPublicEnv): boolean {
	const v = env.BITRIX24_MEDIA_PROXY?.trim().toLowerCase();
	return v === '1' || v === 'true' || v === 'yes';
}

export function buildPictureDelivery(env: BitrixPublicEnv): PictureDelivery {
	return {
		publicOrigin: resolveBitrixPublicOrigin(env),
		useMediaProxy: isBitrixMediaProxyEnabled(env)
	};
}

export function resolvePictureSrc(src: string | undefined, publicOrigin: string | null): string {
	if (!src?.trim()) return '';
	const s = src.trim();
	if (s.startsWith('data:')) return s;
	if (s.startsWith('/images/')) return s;
	if (/^https?:\/\//i.test(s)) return s;
	if (s.startsWith('//')) return `https:${s}`;
	if (!publicOrigin) return s;
	if (s.startsWith('/')) return `${publicOrigin}${s}`;
	return `${publicOrigin}/${s}`;
}

export function catalogMediaProxyPath(
	productId: string,
	fileId: string,
	fieldName: string
): string {
	const q = new URLSearchParams({
		productId,
		fileId,
		fieldName
	});
	return `/api/bitrix/media?${q}`;
}
