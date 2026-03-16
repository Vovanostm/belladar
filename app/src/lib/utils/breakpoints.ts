/**
 * Breakpoint constants — matches tokens.css --bp-* values.
 * Source: _figma-analysis/tokens.json, hierarchy.md
 */

export const breakpoints = {
	mobile: 375,
	tablet: 768,
	desktop: 1440,
	contentMax: 1400,
} as const

export type Breakpoint = keyof typeof breakpoints

/** Media query strings for use in @media or matchMedia */
export const mediaQueries = {
	mobile: `(max-width: ${breakpoints.tablet - 1}px)`,
	tablet: `(min-width: ${breakpoints.tablet}px)`,
	tabletOnly: `(min-width: ${breakpoints.tablet}px) and (max-width: ${breakpoints.desktop - 1}px)`,
	desktop: `(min-width: ${breakpoints.desktop}px)`,
	tabletUp: `(min-width: ${breakpoints.tablet}px)`,
	desktopUp: `(min-width: ${breakpoints.desktop}px)`,
} as const
