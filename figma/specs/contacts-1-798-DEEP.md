# Contacts Section — DEEP SPECIFICATION

**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Node ID**: 1:798 (Frame 1109)  
**Date**: March 13, 2026  
**Method**: get_metadata + get_screenshot + get_design_context (all text nodes)

---

## 1. HIERARCHY (from get_metadata)

```
1:798 Frame 1109          x=138 y=6288  w=1165 h=333
├── 1:799 Frame 1068     x=0   y=0    w=572  h=331  (Contact info block)
│   ├── 1:800 text       "Контакты"              w=391 h=58
│   ├── 1:801 Frame 1067 x=0 y=98  w=269 h=99   (BELLEDAR, address, hours)
│   │   ├── 1:802 text   "BELLEDAR"              w=269 h=23
│   │   ├── 1:803 text   "Москва, Винницкая..."  w=274 h=18
│   │   └── 1:804 text   "С 11:00 до 20:00"     w=125 h=18
│   ├── 1:805 Frame 1040 x=0 y=237 w=331 h=36   (Phone numbers)
│   │   ├── 1:806 Frame 21  w=155 h=36
│   │   │   ├── 1:807 Icons/Phone  w=16 h=16
│   │   │   └── 1:808 text "8 (985) 923 90 39"  w=134 h=16
│   │   └── 1:809 Frame 22  w=156 h=36
│   │       ├── 1:810 Icons/Phone  w=16 h=16
│   │       └── 1:811 text "8 (495) 923 90 39"  w=135 h=16
│   └── 1:812 Frame 1077 x=0 y=313 w=228.31 h=18  (CTA)
│       ├── 1:813 text   "Оставить заявку на дизайн"  w=205 h=18
│       └── 1:814 Frame 136  w=13.31 h=13.31  (Arrow icon)
└── 1:817 image 124      x=592 y=0  w=573 h=333  (Map image)
```

---

## 2. EXACT DIMENSIONS

| Node | Name | Width | Height | Position |
|------|------|-------|--------|----------|
| 1:798 | Frame 1109 | 1165px | 333px | x=138, y=6288 |
| 1:799 | Contact info block | 572px | 331px | left column |
| 1:817 | Map image | 573px | 333px | right column, gap 20px |
| 1:807, 1:810 | Phone icon | 16×16px | — | — |
| 1:814 | Arrow icon | 13.315×13.315px | — | — |

**Gap between columns**: 592 − 572 = **20px**

---

## 3. TYPOGRAPHY SPECS (from get_design_context)

### 3.1 Title — "Контакты" (1:800)

| Property | Value |
|----------|-------|
| Content | `Контакты` |
| Font | Zen Antique, Regular |
| Size | 80px |
| Color | `#191e39` (primary-dark) |
| Line height | none (leading-none) |
| Letter spacing | (default) |
| Whitespace | nowrap |

**Tailwind**: `font-display text-[80px] leading-none text-primary-dark`

---

### 3.2 Brand — "BELLEDAR" (1:802)

| Property | Value |
|----------|-------|
| Content | `BELLEDAR` |
| Font | Inter, Regular |
| Size | 32px |
| Color | `#d3d3d3` (mid-gray) |
| Letter spacing | -1.28px |
| Line height | none |

**Tailwind**: `font-secondary text-[32px] tracking-[-1.28px] leading-none text-[#d3d3d3]`

---

### 3.3 Address — "Москва, Винницкая, дом 8, корпус 3" (1:803)

| Property | Value |
|----------|-------|
| Content | `Москва, Винницкая, дом 8, корпус 3` |
| Font | Inter, Semi Bold |
| Size | 16px |
| Color | `#191e39` |
| Letter spacing | -0.48px |
| Line height | 1.1 |

**Tailwind**: `font-secondary text-[16px] font-semibold tracking-[-0.48px] leading-[1.1] text-primary-dark`

---

### 3.4 Hours — "С 11:00 до 20:00" (1:804)

| Property | Value |
|----------|-------|
| Content | `С 11:00 до 20:00` |
| Font | Inter, Semi Bold |
| Size | 16px |
| Color | `#191e39` |
| Letter spacing | -0.48px |
| Line height | 1.1 |

**Tailwind**: `font-secondary text-[16px] font-semibold tracking-[-0.48px] leading-[1.1] text-primary-dark`

---

### 3.5 Phone 1 — "8 (985) 923 90 39" (1:808)

| Property | Value |
|----------|-------|
| Content | `8 (985) 923 90 39` |
| Font | Inter, Regular |
| Size | 16px |
| Color | `#191e39` |
| Letter spacing | -0.32px |
| Line height | none |

**Tailwind**: `font-secondary text-[16px] font-normal tracking-[-0.32px] leading-none text-primary-dark`

---

### 3.6 Phone 2 — "8 (495) 923 90 39" (1:811)

| Property | Value |
|----------|-------|
| Content | `8 (495) 923 90 39` |
| Font | Inter, Regular |
| Size | 16px |
| Color | `#191e39` |
| Letter spacing | -0.32px |
| Line height | none |

**Tailwind**: Same as 1:808

---

### 3.7 CTA — "Оставить заявку на дизайн" (1:813)

| Property | Value |
|----------|-------|
| Content | `Оставить заявку на дизайн` |
| Font | Onest, Regular |
| Size | 16.643px |
| Color | `#191e39` |
| Letter spacing | -0.4993px |
| Line height | 1.1 |

**Tailwind**: `font-primary text-[16.643px] tracking-[-0.4993px] leading-[1.1] text-primary-dark`

---

## 4. SPACING & LAYOUT

| Element | Gap / Spacing |
|--------|---------------|
| Contact block (1:799) | `gap-[40px]` between children |
| Info block (1:801) | `gap-[20px]` between BELLEDAR, address, hours |
| Phone numbers (1:805) | `gap-[20px]` horizontal between two numbers |
| Phone item (1:806, 1:809) | `gap-[5px]` between icon and text, `py-[10px]` |
| CTA (1:812) | `gap-[10px]` between text and arrow |

---

## 5. ASSET URLs (Figma MCP — valid 7 days)

| Asset | Node | URL |
|-------|------|-----|
| Map image | 1:817 | `https://www.figma.com/api/mcp/asset/a3ae1e19-240e-415c-a1e2-01210f2a0d5f` |
| Phone icon | 1:807, 1:810 | `https://www.figma.com/api/mcp/asset/c4d0c888-cfd8-44fc-a175-34cd41823ea7` |
| Phone vector | — | `https://www.figma.com/api/mcp/asset/b13404d4-a001-4174-bbc8-6aaf82feb408` |
| Arrow icon (Frame 136) | 1:814 | `https://www.figma.com/api/mcp/asset/e7760813-6c91-4445-9b6c-4807db0cd71f` |

**Local map image**: `/images/contact-map.jpg` (547 KB, in `app/static/images/`)

---

## 6. ICON SPECS

### 6.1 Phone Icon (1:807, 1:810)

- **Size**: 16×16px
- **Usage**: `Phone.svelte` from `$lib/components/icons/Phone.svelte`
- **Props**: `class="w-4 h-4 shrink-0"` (16px)
- **Color**: `currentColor` (inherits `text-primary-dark`)

### 6.2 Arrow Icon (1:814) — CTA

- **Size**: 13.315×13.315px
- **Usage**: `ArrowUpRightDiagonal.svelte` or `ArrowRight.svelte` — Figma Frame 136 is diagonal arrow
- **Props**: `class="w-[13.315px] h-[13.315px] shrink-0"`
- **Color**: `currentColor` (inherits link color)

---

## 7. SVELTE IMPLEMENTATION

```svelte
<script lang="ts">
	import Phone from '$lib/components/icons/Phone.svelte';
	import ArrowUpRightDiagonal from '$lib/components/icons/ArrowUpRightDiagonal.svelte';
	import ResponsiveGrid from '$lib/components/molecules/ResponsiveGrid.svelte';
</script>

<section
	class="py-[var(--section-padding-y-fluid)] px-[var(--container-padding-x)] max-w-[1440px] mx-auto overflow-x-hidden"
	data-testid="contacts"
	data-node-id="1:798"
>
	<ResponsiveGrid preset="content">
		{#snippet children()}
		<!-- Left column: contact info (1:799) — 572×331px -->
		<div
			class="flex flex-col gap-[40px] items-start w-full max-w-[572px]"
			data-node-id="1:799"
		>
			<!-- Title (1:800) -->
			<h2
				class="font-display text-[80px] leading-none text-primary-dark whitespace-nowrap"
				data-node-id="1:800"
			>
				Контакты
			</h2>

			<!-- Info block (1:801): BELLEDAR, address, hours -->
			<div class="flex flex-col gap-5 w-full max-w-[269px]" data-node-id="1:801">
				<p
					class="font-secondary text-[32px] font-normal leading-none tracking-[-1.28px] text-[#d3d3d3]"
					data-node-id="1:802"
				>
					BELLEDAR
				</p>
				<p
					class="font-secondary text-[16px] font-semibold tracking-[-0.48px] leading-[1.1] text-primary-dark"
					data-node-id="1:803"
				>
					Москва, Винницкая, дом 8, корпус 3
				</p>
				<p
					class="font-secondary text-[16px] font-semibold tracking-[-0.48px] leading-[1.1] text-primary-dark"
					data-node-id="1:804"
				>
					С 11:00 до 20:00
				</p>
			</div>

			<!-- Phone numbers (1:805) — two numbers side by side -->
			<div class="flex gap-5 items-center flex-wrap" data-node-id="1:805">
				<a
					href="tel:+79859239039"
					class="flex gap-[5px] items-center py-2.5 rounded-[50px] text-primary-dark text-[16px] font-normal tracking-[-0.32px] leading-none hover:text-accent transition-colors"
					data-node-id="1:806"
				>
					<Phone class="w-4 h-4 shrink-0" />
					<span>8 (985) 923 90 39</span>
				</a>
				<a
					href="tel:+74959239039"
					class="flex gap-[5px] items-center py-2.5 rounded-[50px] text-primary-dark text-[16px] font-normal tracking-[-0.32px] leading-none hover:text-accent transition-colors"
					data-node-id="1:809"
				>
					<Phone class="w-4 h-4 shrink-0" />
					<span>8 (495) 923 90 39</span>
				</a>
			</div>

			<!-- CTA (1:812) -->
			<a
				href="#contact"
				class="inline-flex items-center gap-2.5 text-primary-dark text-[16.643px] font-normal tracking-[-0.4993px] leading-[1.1] hover:text-accent transition-colors"
				data-node-id="1:812"
			>
				<span data-node-id="1:813">Оставить заявку на дизайн</span>
				<ArrowUpRightDiagonal class="w-[13.315px] h-[13.315px] shrink-0" />
			</a>
		</div>

		<!-- Right column: map (1:817) — 573×333px -->
		<div
			class="relative w-full h-[250px] sm:h-[320px] lg:h-[333px] min-h-[250px] lg:w-[573px] lg:max-w-[573px]"
			data-node-id="1:817"
		>
			<img
				src="/images/contact-map.jpg"
				alt="Расположение BELLEDAR на карте — Москва, Винницкая, дом 8, корпус 3"
				class="w-full h-full object-cover rounded-md"
			/>
		</div>
		{/snippet}
	</ResponsiveGrid>
</section>
```

---

## 8. DISCREPANCIES vs CURRENT IMPLEMENTATION

| Item | Figma | Current | Action |
|------|-------|---------|--------|
| Address | Москва, Винницкая, дом 8, корпус 3 | Москва, Дмитровский переулок 2 | Update to Figma |
| Phone numbers | **Two**: 8 (985) 923 90 39, 8 (495) 923 90 39 | One: +7 (495) 424-63-24 | Add second, update numbers |
| Map button | Not in Figma (CTA only) | "Построить маршрут на Яндекс картах" | Optional UX addition |
| Arrow icon | Frame 136 (diagonal) | ArrowRight (horizontal) | Consider ArrowUpRightDiagonal |
| BELLEDAR color | #d3d3d3 | text-mid-gray | Verify token match |

---

## 9. VALIDATION CHECKLIST

- [ ] Title: Zen Antique, 80px, #191e39
- [ ] BELLEDAR: Inter 32px, #d3d3d3, tracking -1.28px
- [ ] Address: Inter Semi Bold 16px, #191e39
- [ ] Hours: Inter Semi Bold 16px, #191e39
- [ ] Phone 1: 8 (985) 923 90 39 with 16×16 icon
- [ ] Phone 2: 8 (495) 923 90 39 with 16×16 icon
- [ ] CTA: Onest 16.643px with 13.315×13.315 arrow
- [ ] Contact block: 572×331px, gap 40px
- [ ] Map: 573×333px
- [ ] Column gap: 20px
