# Novinki (New Products) Section — Deep Specification

**Figma node:** 1:717  
**File:** DJBC63r2JueF1NbN1TxFzK  
**Source:** https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-717

---

## 1. Hierarchy (from get_metadata)

```
Frame 1099 (1:717) — 1400×812px, x=20, y=2855
├── text "Новинки" (1:718) — 346×58px, x=1054, y=0
├── Frame 1066 (1:719) — 460×24px, x=1, y=33
│   ├── text "Мебель VITTORIO GRIFONI" (1:720) — 416×23px
│   └── Frame 1063 (1:721) — 24×24px (arrow icon)
├── Line 10 (1:724) — 1400×0px, y=93 (divider)
└── Frame 1062 (1:725) — 1396×683px, x=1, y=129
    ├── Frame 1060 (1:726) — Card 1: 452×683px, x=0
    │   ├── Rectangle 2141 (1:727) — Image: 452×587px
    │   └── Frame 1048 (1:728) — Details: 452×81px, y=602
    │       ├── text "40 000 ₽" (1:729)
    │       ├── text "Кресло фабрика Vittorio Grifoni" (1:731)
    │       └── Frame 1046 (1:732)
    │           ├── text "Кресла" (1:733)
    │           └── text "арт.2061" (1:734)
    ├── Frame 1061 (1:735) — Card 2: 452×683px, x=472
    │   ├── Rectangle 2141 (1:736) — Image: 452×587px
    │   └── Frame 1048 (1:737) — Details
    │       ├── text "20 000 ₽" (1:738)
    │       ├── text "Подсвечник Vittorio Grifoni" (1:740)
    │       └── Frame 1046 (1:741)
    │           ├── text "Декор" (1:742)
    │           └── text "арт.2031" (1:743)
    └── Frame 1062 (1:744) — Card 3: 452×683px, x=944
        ├── Rectangle 2141 (1:745) — Image: 452×587px
        └── Frame 1048 (1:746) — Details
            ├── text "5 000 ₽" (1:747)
            ├── text "Диффузор Vittorio Grifoni" (1:749)
            └── Frame 1046 (1:750)
                ├── text "Декор" (1:751)
                └── text "арт.4123" (1:752)
```

---

## 2. Section Dimensions

| Element | Width | Height | Position |
|--------|-------|--------|----------|
| Section (1:717) | 1400px | 812px | — |
| Section title "Новинки" (1:718) | 346px | 58px | x=1054, y=0 |
| Brand row (1:719) | 460px | 24px | x=1, y=33 |
| Divider (1:724) | 1400px | 0px | y=93 |
| Cards container (1:725) | 1396px | 683px | x=1, y=129 |
| **Product card** | **452px** | **683px** | — |
| **Product image** | **452px** | **587px** | — |
| Card details block | 452px | 81px | y=602 (from card top) |

---

## 3. Spacing

| Context | Value | Source |
|---------|-------|--------|
| Gap between cards | **20px** | Frame 1:725 `gap-[20px]` |
| Gap image ↔ details | **15px** | Card frames `gap-[15px]` |
| Gap price ↔ title | **16px** | Details frames `gap-[16px]` |
| Gap title ↔ category | **16px** | Details frames `gap-[16px]` |
| Gap category ↔ article | **10px** | Frame 1:732/741/750 `gap-[10px]` |

**Card positions (confirming 20px gap):**
- Card 1: x=0, width=452 → ends at 452
- Card 2: x=472 → gap = 472 − 452 = **20px**
- Card 3: x=944 → gap = 944 − 472 − 452 = **20px**

---

## 4. Typography (from get_design_context)

### Section title (1:718) — "Новинки"
| Property | Value |
|----------|-------|
| Font | Zen Antique Regular |
| Size | 80px |
| Color | #191e39 (`--color-primary-dark`) |
| Line height | none (leading-none) |
| Style | not-italic, whitespace-nowrap |

### Brand name (1:720) — "Мебель VITTORIO GRIFONI"
| Property | Value |
|----------|-------|
| Font | Inter Regular |
| Size | 32px |
| Color | #d3d3d3 (`--color-mid-gray`) |
| Line height | none |
| Style | font-normal, whitespace-nowrap |

### Price (1:729, 1:738, 1:747)
| Property | Value |
|----------|-------|
| Font | Inter Semi_Bold |
| Size | 16px |
| Color | #191e39 (`--color-primary-dark`) |
| Line height | 1.1 |

### Product title (1:731, 1:740, 1:749)
| Property | Value |
|----------|-------|
| Font | Inter Regular |
| Size | 16px |
| Color | #191e39 (`--color-primary-dark`) |
| Line height | 1.1 |

### Category (1:733, 1:742, 1:751)
| Property | Value |
|----------|-------|
| Font | Inter Regular |
| Size | 12px |
| Color | #191e39 (`--color-primary-dark`) |

### Article number (1:734, 1:743, 1:752)
| Property | Value |
|----------|-------|
| Font | Inter Regular |
| Size | 12px |
| Color | #a5a5a5 (`--color-label`) |

---

## 5. Product Data (Sample)

| Card | Price | Title | Category | Article |
|------|-------|-------|----------|---------|
| 1 | 40 000 ₽ | Кресло фабрика Vittorio Grifoni | Кресла | арт.2061 |
| 2 | 20 000 ₽ | Подсвечник Vittorio Grifoni | Декор | арт.2031 |
| 3 | 5 000 ₽ | Диффузор Vittorio Grifoni | Декор | арт.4123 |

---

## 6. Image Assets (Figma MCP URLs, valid 7 days)

| Node | Asset | URL |
|------|-------|-----|
| 1:727 | Chair (Rectangle 2141) | https://www.figma.com/api/mcp/asset/3ae02918-97f8-4939-b1ab-9e7477501542 |
| 1:736 | Reindeer candlestick (Rectangle 2142) | https://www.figma.com/api/mcp/asset/eee7cbc9-028d-495f-b9a6-514808963eab |
| 1:745 | Diffuser (Rectangle 2143) | https://www.figma.com/api/mcp/asset/0809439f-14d5-41d8-a272-b723b43f7492 |
| 1:721 | Arrow icon (Frame 1063) | https://www.figma.com/api/mcp/asset/b4e15d12-6188-4921-8acb-bb5700bf34ce |
| 1:724 | Divider line (Line 10) | https://www.figma.com/api/mcp/asset/78202c3f-89df-4af7-b70d-7b7eeff40148 |

**Action:** Download to `app/static/images/novinki/` and reference locally.

---

## 7. Product Card Structure

```
ProductCard (452×683px)
├── Image container (452×587px)
│   └── <img> object-cover
└── Details block (452×96px = 15px gap + 81px content)
    ├── Price (16px semibold, #191e39)
    ├── Title (16px regular, #191e39)
    └── Meta row (12px, gap 10px)
        ├── Category (#191e39)
        └── Article (#a5a5a5)
```

---

## 8. Design Tokens Mapping

| Figma value | Design token |
|------------|--------------|
| #191e39 | `--color-primary-dark` |
| #d3d3d3 | `--color-mid-gray` |
| #a5a5a5 | `--color-label` |
| Zen Antique | `--font-family-display` |
| Inter | `--font-family-secondary` |
| 80px title | `--text-h1-fluid` (clamp 40–80px) |
| 32px brand | `--text-footer-title-fluid` (clamp 20–32px) |

---

## 9. Svelte Component Code

### NovinkiSection.svelte

```svelte
<script lang="ts">
	import ProductCard from '$lib/components/ProductCard.svelte';
	import ArrowUpRight from '$lib/components/icons/ArrowUpRight.svelte';

	/** Figma node 1:717 — Novinki (New Products) section. */
	interface Product {
		id: number | string;
		name: string;
		price: string;
		category: string;
		article: string;
		imageUrl: string;
		slug?: string;
	}

	interface Props {
		products: Product[];
		brandName?: string;
		brandHref?: string;
	}

	let {
		products,
		brandName = 'Мебель VITTORIO GRIFONI',
		brandHref = '/brands/vittorio-grifoni'
	}: Props = $props();
</script>

<section
	class="py-[var(--section-padding-y-fluid)] px-[var(--container-padding-x)] max-w-[var(--max-width-screen)] mx-auto"
	data-testid="novinki"
	data-node-id="1:717"
>
	<!-- Figma 1:718–720: Header row — brand left, title right -->
	<div class="flex justify-between items-end gap-4 mb-6">
		<a
			href={brandHref}
			class="flex items-center gap-5 text-mid-gray text-footer-title-fluid font-normal leading-none hover:text-primary transition-colors"
			data-node-id="1:719"
		>
			<span data-node-id="1:720">{brandName}</span>
			<ArrowUpRight class="w-6 h-6 shrink-0" data-node-id="1:721" />
		</a>
		<h2
			class="font-display text-primary-dark text-[80px] font-normal leading-none tracking-6xl"
			data-node-id="1:718"
		>
			Новинки
		</h2>
	</div>

	<!-- Figma 1:724: Divider -->
	<div class="w-full h-px bg-divider mb-8" data-node-id="1:724"></div>

	<!-- Figma 1:725: Product cards — 452×683, gap 20px -->
	<div class="flex gap-5 justify-center flex-wrap" data-node-id="1:725">
		{#each products as product}
			<div class="w-[452px] shrink-0">
				<ProductCard
					id={product.id}
					name={product.name}
					price={product.price}
					category={product.category}
					article={product.article}
					imageUrl={product.imageUrl}
					slug={product.slug ?? String(product.id)}
					variant="novinki"
				/>
			</div>
		{/each}
	</div>
</section>
```

### ProductCard.svelte — Novinki variant

Add optional `variant` prop to support fixed 452×587 image dimensions:

```svelte
<script lang="ts">
	interface Props {
		id: number | string;
		category: string;
		article: string;
		name: string;
		price: string;
		imageUrl?: string;
		slug?: string;
		/** 'default' = aspect-square (Catalog), 'novinki' = 452×587 fixed */
		variant?: 'default' | 'novinki';
	}

	let {
		id,
		category,
		article,
		name,
		price,
		imageUrl,
		slug = String(id),
		variant = 'default'
	}: Props = $props();

	let imageHeight = $derived(variant === 'novinki' ? '587px' : 'auto');
	let imageAspect = $derived(variant === 'novinki' ? '' : 'aspect-square');
	let cardGap = $derived(variant === 'novinki' ? 'gap-[15px]' : 'gap-2 sm:gap-2.5 md:gap-[11px]');
	let detailsGap = $derived(variant === 'novinki' ? 'gap-[16px]' : 'gap-2 sm:gap-4 md:gap-4');
</script>

<a href="/products/{slug}" class="group block" data-testid="product-card">
	<div class="flex flex-col {cardGap} {variant === 'novinki' ? 'w-[452px]' : 'min-w-0'}">
		<div
			class="bg-placeholder w-full overflow-hidden rounded-sm group-hover:bg-image-placeholder transition-colors {imageAspect}"
			class:h-[587px]={variant === 'novinki'}
			class:w-[452px]={variant === 'novinki'}
		>
			{#if imageUrl}
				<img
					src={imageUrl}
					alt={name}
					class="w-full h-full object-cover"
					width={variant === 'novinki' ? 452 : undefined}
					height={variant === 'novinki' ? 587 : undefined}
				/>
			{/if}
		</div>
		<div class="flex flex-col {detailsGap}">
			<!-- Figma 1:729: Inter Semi_Bold 16px #191e39 -->
			<p class="text-primary-dark text-[16px] font-semibold leading-[1.1]">
				{price}
			</p>
			<!-- Figma 1:731: Inter Regular 16px #191e39 -->
			<p class="text-primary-dark text-[16px] font-normal leading-[1.1] line-clamp-2">
				{name}
			</p>
			<!-- Figma 1:732: Category #191e39, Article #a5a5a5, gap 10px -->
			<div class="flex items-center gap-[10px] text-[12px] font-normal leading-[1.1]">
				<span class="text-primary-dark">{category}</span>
				<span class="text-label">{article}</span>
			</div>
		</div>
	</div>
</a>
```

---

## 10. Validation Checklist

- [ ] Section title "Новинки": Zen Antique 80px, #191e39
- [ ] Brand link: Inter 32px, #d3d3d3, arrow icon 24×24
- [ ] Divider: 1px, full width
- [ ] Cards: 452×683px each, 20px gap
- [ ] Images: 452×587px, object-cover
- [ ] Price: Inter Semi_Bold 16px, #191e39
- [ ] Title: Inter Regular 16px, #191e39
- [ ] Category: Inter 12px, #191e39
- [ ] Article: Inter 12px, #a5a5a5
- [ ] Gap image↔details: 15px
- [ ] Gap price↔title↔meta: 16px
- [ ] Gap category↔article: 10px

---

## 11. Product Card Spec Summary

| Property | Value |
|----------|-------|
| Card size | 452×683px |
| Image size | 452×587px |
| Gap between cards | 20px |
| Price | Inter Semi_Bold, 16px, #191e39 |
| Title | Inter Regular, 16px, #191e39 |
| Category | Inter Regular, 12px, #191e39 |
| Article | Inter Regular, 12px, #a5a5a5 |
| Internal gaps | 15px (image↔details), 16px (between text rows), 10px (category↔article) |
