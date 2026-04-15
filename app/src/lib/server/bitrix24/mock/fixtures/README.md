# Bitrix mock fixtures

Static data for `BITRIX24_MODE=mock`. No secrets. Edit TypeScript modules only (no checked-in JSON blobs).

**Contracts:** [`repository-types.ts`](../../repository-types.ts), [`types.ts`](../../types.ts). Product surface type: `$lib/types/product` (`Product`).

**Related:** [AGENTS.md](../../../../../../../AGENTS.md) (Bitrix mock vs production), [prd/SDD_BITRIX24_PRODUCTION_TESTING.md](../../../../../../../prd/SDD_BITRIX24_PRODUCTION_TESTING.md) (release gates + fixture parity table).

## Layout

| Module                             | Exports                                                                          | Domain type                                                      | Consumed by                                                               |
| ---------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [`products.ts`](./products.ts)     | `mockProducts`                                                                   | `BitrixProduct` → `Product` via [`catalog.ts`](../../catalog.ts) | `mock/mock-client.ts` (`catalog.product.*`)                               |
| [`categories.ts`](./categories.ts) | `mockCategories`                                                                 | `BitrixSection` → `Category`                                     | `mock/mock-client.ts` (`catalog.section.list`)                            |
| [`blog-posts.ts`](./blog-posts.ts) | `mockBlogPosts`                                                                  | `BlogPost` (already domain-shaped)                               | [`blog.ts`](../../blog.ts) (`createMockBlogSlice`; not REST-mocked)       |
| [`brands.ts`](./brands.ts)         | `mockBrands`                                                                     | `Brand`                                                          | [`brands.ts`](../../brands.ts) (`createMockBrandsSlice`; not REST-mocked) |
| [`orders.ts`](./orders.ts)         | `generateMockOrderResponse`, `generateOrderStatusResponse`, `mockOrderIdCounter` | `sale.order.*` payloads                                          | `mock/mock-client.ts`                                                     |
| [`leads.ts`](./leads.ts)           | `generateMockLead`                                                               | CRM lead add response                                            | `mock/mock-client.ts` (`crm.lead.add`)                                    |

**Barrel:** import from [`index.ts`](./index.ts) (`./fixtures` or `./fixtures/index`) for stable paths; domain files remain the source of truth.

## REST coverage in mock client

[`mock-client.ts`](../mock-client.ts) implements: `catalog.product.list`, `catalog.product.get`, `catalog.section.list`, `sale.order.add`, `sale.order.get`, `crm.lead.add`. Blog and brand slices read fixtures in-process (no `callMockMethod` routes).

## Gaps and invariants

- **Brand names:** `mockBrands[].name` must match `mockProducts[].PROPERTY_BRAND` strings where those products should appear under `getProductsByBrand` / counts.
- **Inactive products:** mock catalog uses `ACTIVE: 'Y'` everywhere; tests for inactive rows should inject via `BitrixCallMethod` mocks (see `catalog.test.ts`), not fixture rows unless a second use case appears.
- **Blog empty slice:** use `createEmptyBlogSlice()` in production resolver tests; do not strip `mockBlogPosts` to simulate empty unless a dedicated scenario requires it.
- **IDs:** fixture IDs are stable for dev/e2e; they are not portal IDs—do not assume they exist on real Bitrix.

## Adding a product row

1. Extend `mockCategories` if you need a new section hierarchy.
2. Add a `BitrixProduct` entry in `products.ts` (use the local `createProduct` helper or a full literal for special cases).
3. If the brand should show on `/brands`, add or align an entry in `brands.ts` and keep `PROPERTY_BRAND` consistent.
4. Run `pnpm run test:unit -- src/lib/server/bitrix24` and `pnpm run check` from `app/`.
