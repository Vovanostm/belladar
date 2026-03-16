/**
 * Belledar Design Tokens V2
 * References CSS variables from design-system.css - zero hardcoded values
 * Source: Figma specs (figma/specs/*.json)
 *
 * @see DESIGN_SYSTEM_V2.md for usage guide
 */

// ─── Colors (CSS variable references) ───────────────────────────────────────

export const colors = {
	primary: 'var(--color-primary)',
	primaryDark: 'var(--color-primary-dark)',
	white: 'var(--color-white)',
	black: 'var(--color-black)',

	accent: 'var(--color-accent)',
	accentMobile: 'var(--color-accent-mobile)',

	secondary: 'var(--color-secondary)',
	surface: 'var(--color-surface)',
	headerDark: 'var(--color-header-dark)',
	placeholder: 'var(--color-placeholder)',
	imagePlaceholder: 'var(--color-image-placeholder)',
	imageBg: 'var(--color-image-bg)',

	muted: 'var(--color-muted)',
	placeholderText: 'var(--color-placeholder-text)',
	label: 'var(--color-label)',
	labelMuted: 'var(--color-label-muted)',
	midGray: 'var(--color-mid-gray)',
	divider: 'var(--color-divider)',
	footer: 'var(--color-footer)',

	error: 'var(--color-error)',
	overlay: 'var(--color-overlay)',
	mutedOverlay: 'var(--color-muted-overlay)',
	textOnDark: 'var(--color-text-on-dark)',
	textMutedOnDark: 'var(--color-text-muted-on-dark)',

	menuBg: 'var(--color-menu-bg)',
	footerBg: 'var(--color-footer-bg)',
	addToCartBg: 'var(--color-add-to-cart-bg)',
	favoriteBg: 'var(--color-favorite-bg)',
} as const

// ─── Typography ─────────────────────────────────────────────────────────────

export const fontFamily = {
	primary: 'var(--font-family-primary)',
	secondary: 'var(--font-family-secondary)',
	accent: 'var(--font-family-accent)',
	display: 'var(--font-family-display)',
	brand: 'var(--font-family-brand)',
} as const

export const fontSize = {
	'2xs': 'var(--text-2xs)',
	'2xsSimilar': 'var(--text-2xs-similar)',
	'2xsMeta': 'var(--text-2xs-meta)',
	xs: 'var(--text-xs)',
	sm: 'var(--text-sm)',
	smAlt: 'var(--text-sm-alt)',
	base: 'var(--text-base)',
	baseAlt: 'var(--text-base-alt)',
	md: 'var(--text-md)',
	search: 'var(--text-search)',
	lg: 'var(--text-lg)',
	xl: 'var(--text-xl)',
	'2xl': 'var(--text-2xl)',
	'3xl': 'var(--text-3xl)',
	'4xl': 'var(--text-4xl)',
	'5xl': 'var(--text-5xl)',
	hero: 'var(--text-hero)',
} as const

export const fontWeight = {
	regular: 'var(--font-regular)',
	medium: 'var(--font-medium)',
	semibold: 'var(--font-semibold)',
} as const

export const letterSpacing = {
	'2xs': 'var(--tracking-2xs)',
	xs: 'var(--tracking-xs)',
	sm: 'var(--tracking-sm)',
	base: 'var(--tracking-base)',
	md: 'var(--tracking-md)',
	lg: 'var(--tracking-lg)',
	xl: 'var(--tracking-xl)',
	'2xl': 'var(--tracking-2xl)',
	'3xl': 'var(--tracking-3xl)',
	'4xl': 'var(--tracking-4xl)',
	'5xl': 'var(--tracking-5xl)',
	'6xl': 'var(--tracking-6xl)',
	hero: 'var(--tracking-hero)',
} as const

export const lineHeight = {
	none: 'var(--leading-none)',
	tight: 'var(--leading-tight)',
	relaxed: 'var(--leading-relaxed)',
} as const

// ─── Spacing ────────────────────────────────────────────────────────────────

export const spacing = {
	0: 'var(--space-0)',
	1: 'var(--space-1)',
	'1.5': 'var(--space-1-5)',
	2: 'var(--space-2)',
	2_5: 'var(--space-2-5)',
	3: 'var(--space-3)',
	4: 'var(--space-4)',
	4_25: 'var(--space-4-25)',
	4_75: 'var(--space-4-75)',
	5: 'var(--space-5)',
	6: 'var(--space-6)',
	7: 'var(--space-7)',
	7_75: 'var(--space-7-75)',
	8: 'var(--space-8)',
	9: 'var(--space-9)',
	9_75: 'var(--space-9-75)',
	10: 'var(--space-10)',
	12: 'var(--space-12)',
	14: 'var(--space-14)',
	15: 'var(--space-15)',
	16: 'var(--space-16)',
	20: 'var(--space-20)',
	24: 'var(--space-24)',

	productGap: 'var(--space-product-gap)',
	brandGroup: 'var(--space-brand-group)',
	filterGap: 'var(--space-filter-gap)',
	searchPadding: 'var(--space-search-padding)',
	contentPadding: 'var(--space-content-padding)',
} as const

// ─── Layout ─────────────────────────────────────────────────────────────────

export const layout = {
	maxWidthScreen: 'var(--max-width-screen)',
	maxWidthContent: 'var(--max-width-content)',
	maxWidthMobile: 'var(--max-width-mobile)',
	maxWidthMobileSm: 'var(--max-width-mobile-sm)',
	contentWidthNarrow: 'var(--content-width-narrow)',

	sectionPadding: 'var(--section-padding)',
	containerPadding: 'var(--container-padding)',

	headerHeight: 'var(--header-height)',
	heroHeight: 'var(--hero-height)',
	footerHeight: 'var(--footer-height)',
	footerPadding: 'var(--footer-padding)',

	searchBarWidth: 'var(--search-bar-width)',
	searchBarHeight: 'var(--search-bar-height)',
	logoWidth: 'var(--logo-width)',
	logoHeight: 'var(--logo-height)',
	iconSm: 'var(--icon-sm)',
	iconMd: 'var(--icon-md)',
	menuWidth: 'var(--menu-width)',
	colorSwatchSize: 'var(--color-swatch-size)',

	portfolioImageWidth: 'var(--portfolio-image-width)',
	portfolioImageHeight: 'var(--portfolio-image-height)',
	productCardWidth: 'var(--product-card-width)',
	productCardImageHeight: 'var(--product-card-image-height)',
	productImageHeight: 'var(--product-image-height)',
	decorCardWidth: 'var(--decor-card-width)',
	decorCardImageHeight: 'var(--decor-card-image-height)',
	catalogTileSize: 'var(--catalog-tile-size)',
	catalogTileHeight: 'var(--catalog-tile-height)',
	aboutImageWidth: 'var(--about-image-width)',
	aboutImageHeight: 'var(--about-image-height)',
	aboutAccentWidth: 'var(--about-accent-width)',
	aboutAccentHeight: 'var(--about-accent-height)',
	blogCardWidth: 'var(--blog-card-width)',
	blogCardImageHeight: 'var(--blog-card-image-height)',
	contactFormWidth: 'var(--contact-form-width)',
	brandCardWidth: 'var(--brand-card-width)',
	brandCardHeight: 'var(--brand-card-height)',
	brandCardLogoSize: 'var(--brand-card-logo-size)',
	galleryMainHeight: 'var(--gallery-main-height)',
	galleryThumbnailSize: 'var(--gallery-thumbnail-size)',
	galleryThumbnailGap: 'var(--gallery-thumbnail-gap)',
} as const

// ─── Border Radius ─────────────────────────────────────────────────────────

export const borderRadius = {
	sm: 'var(--radius-sm)',
	md: 'var(--radius-md)',
	card: 'var(--radius-card)',
	pill: 'var(--radius-pill)',
	button: 'var(--radius-button)',
} as const

// ─── Borders ───────────────────────────────────────────────────────────────

export const border = {
	width: 'var(--border-width)',
	widthButton: 'var(--border-width-button)',
} as const

// ─── Shadows ──────────────────────────────────────────────────────────────

export const shadow = {
	sm: 'var(--shadow-sm)',
	md: 'var(--shadow-md)',
	lg: 'var(--shadow-lg)',
} as const

// ─── Transitions ───────────────────────────────────────────────────────────

export const transition = {
	durationFast: 'var(--duration-fast)',
	durationNormal: 'var(--duration-normal)',
	durationSlow: 'var(--duration-slow)',
	easeDefault: 'var(--ease-default)',
	easeInOut: 'var(--ease-in-out)',
} as const
