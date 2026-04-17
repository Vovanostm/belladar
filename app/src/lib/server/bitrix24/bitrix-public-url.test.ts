import { describe, it, expect } from 'vitest';
import {
	resolveBitrixPublicOrigin,
	resolvePictureSrc,
	isBitrixMediaProxyEnabled,
	catalogMediaProxyPath
} from './bitrix-public-url';

describe('bitrix-public-url', () => {
	it('resolveBitrixPublicOrigin prefers explicit env', () => {
		expect(
			resolveBitrixPublicOrigin({
				BITRIX24_PUBLIC_ORIGIN: 'https://portal.example.com/',
				BITRIX24_WEBHOOK_URL: 'https://other.bitrix24.com/rest/1/x/'
			})
		).toBe('https://portal.example.com');
	});

	it('resolveBitrixPublicOrigin derives from webhook URL', () => {
		expect(
			resolveBitrixPublicOrigin({
				BITRIX24_WEBHOOK_URL: 'https://tenant.bitrix24.ru/rest/99/secretcode/'
			})
		).toBe('https://tenant.bitrix24.ru');
	});

	it('resolvePictureSrc leaves data URLs and /images/ as-is', () => {
		expect(resolvePictureSrc('data:image/svg+xml,abc', null)).toBe('data:image/svg+xml,abc');
		expect(resolvePictureSrc('/images/x.png', 'https://p.example.com')).toBe('/images/x.png');
	});

	it('resolvePictureSrc prefixes relative portal paths', () => {
		expect(resolvePictureSrc('/upload/iblock/a.png', 'https://p.example.com')).toBe(
			'https://p.example.com/upload/iblock/a.png'
		);
	});

	it('isBitrixMediaProxyEnabled', () => {
		expect(isBitrixMediaProxyEnabled({ BITRIX24_MEDIA_PROXY: '1' })).toBe(true);
		expect(isBitrixMediaProxyEnabled({ BITRIX24_MEDIA_PROXY: 'true' })).toBe(true);
		expect(isBitrixMediaProxyEnabled({ BITRIX24_MEDIA_PROXY: '0' })).toBe(false);
		expect(isBitrixMediaProxyEnabled({ BITRIX24_MODE: 'production' })).toBe(true);
		expect(isBitrixMediaProxyEnabled({ BITRIX24_MODE: 'PRODUCTION' })).toBe(true);
		expect(
			isBitrixMediaProxyEnabled({ BITRIX24_MODE: 'production', BITRIX24_MEDIA_PROXY: '0' })
		).toBe(false);
		expect(isBitrixMediaProxyEnabled({})).toBe(false);
		expect(isBitrixMediaProxyEnabled({ BITRIX24_MODE: 'mock' })).toBe(false);
	});

	it('catalogMediaProxyPath builds query string', () => {
		expect(catalogMediaProxyPath('10', '134', 'detailPicture')).toBe(
			'/api/bitrix/media?productId=10&fileId=134&fieldName=detailPicture'
		);
	});
});
