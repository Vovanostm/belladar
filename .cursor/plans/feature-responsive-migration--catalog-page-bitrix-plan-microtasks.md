# Catalog Page & Bitrix Categories Implementation Plan

**Goal:** Fix header contrast on /catalog (light theme), harden getCategories Bitrix24 adapter, enable category filter UI, and verify with tests.

**Design:** `.cursor/plans/feature-responsive-migration--catalog-page-bitrix.plan.md`

---

## Dependency Graph

```
Batch 1 (parallel): 1.1, 1.2 [foundation - no deps]
Batch 2 (parallel): 2.1, 2.2 [depends on 1.2]
Batch 3 (parallel): 3.1 [depends on 1.2, 2.1]
```

---

## Batch 1: Foundation (parallel - 2 implementers)

All tasks in this batch have NO dependencies and run simultaneously.

### Task 1.1: catalog-header-light-theme
**File:** `app/src/routes/catalog/+page.svelte`
**Test:** none (visual verification)
**Depends:** none

**Change:** Add `theme="light"` prop to Header component on line 32.

```svelte
<!-- BEFORE -->
<Header />

<!-- AFTER -->
<Header theme="light" />
```

**Verify:** Open http://localhost:5674/catalog - header text should be dark on white background
**Commit:** `fix: set Header theme="light" on catalog page for contrast`

---

### Task 1.2: bitrix-getcategories-normalize
**File:** `app/src/lib/server/bitrix24/catalog.ts`
**Test:** `app/src/lib/server/bitrix24/catalog.test.ts`
**Depends:** none

**Changes:**
1. Change filter from `active: 'Y'` to `ACTIVE: 'Y'` (line 144) to align with getProducts
2. Normalize response parsing to handle multiple API response shapes

```typescript
// In getCategories function, change filter (line 144):
filter: { iblockId: 14, ACTIVE: 'Y' }  // Was: active: 'Y'

// Normalize response parsing to handle alternate shapes:
const raw = response.result;
let sections: SectionListItem[] = [];

if (Array.isArray(raw)) {
  sections = raw;
} else if (raw?.sections) {
  sections = raw.sections;
} else if (raw) {
  // Handle case where SDK returns sections at root level
  sections = (raw as Record<string, unknown>).sections as SectionListItem[] ?? [];
}
```

**Add test cases to catalog.test.ts:**
```typescript
it('handles result as array format from Bitrix24', async () => {
  vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
  vi.mocked(client.callMethod).mockResolvedValue({
    result: [
      { id: '1', name: 'Furniture', iblockSectionId: null, active: 'Y' }
    ]
  } as unknown as Awaited<ReturnType<typeof client.callMethod>>);

  const categories = await getCategories();
  
  expect(categories).toHaveLength(1);
  expect(categories[0].name).toBe('Furniture');
});

it('normalizes filter to ACTIVE uppercase (matches getProducts)', async () => {
  vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
  vi.mocked(client.callMethod).mockResolvedValue({
    result: { sections: [] }
  } as unknown as Awaited<ReturnType<typeof client.callMethod>>);

  await getCategories();
  
  expect(client.callMethod).toHaveBeenCalledWith(
    'catalog.section.list',
    expect.objectContaining({
      filter: expect.objectContaining({ ACTIVE: 'Y' })
    })
  );
});
```

**Verify:** `cd app && pnpm run test:unit -- src/lib/server/bitrix24/catalog.test.ts`
**Commit:** `fix: normalize getCategories filter and response parsing`

---

## Batch 2: UI Integration (parallel - 2 implementers)

All tasks depend on Batch 1 completing.

### Task 2.1: catalog-filters-category-select-page
**File:** `app/src/routes/catalog/+page.svelte`
**Test:** none (integration with 2.2)
**Depends:** 1.2 (categories must be properly fetched from Bitrix24)

**Change:** Pass categories to CatalogFilters component.

```svelte
<!-- In +page.svelte, modify CatalogFilters call (around line 61) -->
<CatalogFilters
  activeFilters={data.activeFilters}
  brands={data.brands}
  colors={data.colors}
  tagsList={data.tagsList}
  categories={data.categories}  <!-- ADD THIS -->
/>
```

**Verify:** Build passes - check that categories are passed to component
**Commit:** `feat: pass categories to CatalogFilters component`

---

### Task 2.2: catalog-filters-category-select-component
**File:** `app/src/lib/components/CatalogFilters.svelte`
**Test:** none (visual verification)
**Depends:** 1.2 (getCategories must return proper data)

**Changes:**
1. Add `categories` prop to interface and destructuring
2. Enable the category select (remove `disabled`)
3. Populate with category options
4. Wire onchange to updateFilter

```svelte
<script lang="ts">
  import { base } from '$app/paths';
  import FilterAlt from './icons/FilterAlt.svelte';

  interface Props {
    activeFilters: {
      category: string | null;
      brand: string | null;
      color: string | null;
      tags: string | null;
      sort: string;
    };
    brands: string[];
    colors: string[];
    tagsList: string[];
    categories: { id: string; name: string }[];  <!-- ADD THIS -->
  }

  let { activeFilters, brands, colors, tagsList, categories }: Props = $props();  <!-- UPDATE -->

  // ... rest of existing code ...

  <!-- Replace disabled category select (lines 52-59) with: -->
  <select
    class="w-[266px] h-[100px] px-5 bg-stone-50 rounded text-slate-800 text-base font-normal font-['Inter']"
    value={activeFilters.category ?? ''}
    onchange={(e) => updateFilter('category', (e.currentTarget as HTMLSelectElement).value || null)}
  >
    <option value="">Все категории</option>
    {#each categories as category (category.id)}
      <option value={category.id}>{category.name}</option>
    {/each}
  </select>
```

**Verify:** Open /catalog - category dropdown should show categories and update ?category= URL param
**Commit:** `feat: enable category select in CatalogFilters with ?category= sync`

---

## Batch 3: Verification (single task)

All tasks depend on Batch 2 completing.

### Task 3.1: tests-and-verify-catalog
**File:** `app/src/lib/server/bitrix24/catalog.test.ts`
**Test:** runs existing tests + new tests
**Depends:** 1.2, 2.1, 2.2

**Changes:** The test cases were already added in Task 1.2. This task runs verification.

**Run verification:**
```bash
cd app && pnpm run check
cd app && pnpm run test:unit -- src/lib/server/bitrix24/catalog.test.ts
```

**Additional test case for robustness (optional):**
```typescript
it('returns empty array when API returns null/undefined result', async () => {
  vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
  vi.mocked(client.callMethod).mockResolvedValue({
    result: null
  } as unknown as Awaited<ReturnType<typeof client.callMethod>>);

  const categories = await getCategories();
  
  expect(categories).toHaveLength(0);
});
```

**Verify:** All tests pass, type check passes
**Commit:** `test: add getCategories response shape tests, verify type check`

---

## Summary

| Batch | Tasks | Files Modified |
|-------|-------|----------------|
| 1 | 1.1, 1.2 | catalog/+page.svelte, catalog.ts, catalog.test.ts |
| 2 | 2.1, 2.2 | catalog/+page.svelte, CatalogFilters.svelte |
| 3 | 3.1 | catalog.test.ts |

**Parallel execution:** Tasks 1.1 and 1.2 can run in parallel (different files). Tasks 2.1 and 2.2 run in parallel after 1.2 completes. Task 3.1 runs after both 2.1 and 2.2 complete.
