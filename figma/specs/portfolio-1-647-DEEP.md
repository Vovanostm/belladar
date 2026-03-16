# Portfolio Section — Deep Specification (Figma Node 1:647)

**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Node ID**: 1:647 (Frame 1072)  
**Component**: Portfolio Section  
**Date**: 2026-03-13

---

## 1. Node Hierarchy (from get_metadata)

```
Frame 1072 (1:647) — x:19, y:4648, 1406×1437px
├── Text "Наши проекты" (1:648) — x:817, y:0, 584×58px
├── Text "портфолио" (1:649) — x:2, y:34, 171×23px
├── Frame 128 (1:650) — Project 1 text block — x:721, y:117, 458×188px
│   ├── Text "Интерьер загородного дома" (1:651) — 447×32px
│   └── Text description (1:652) — 458×132px
├── Frame 130 (1:653) — Project 2 text block — x:721, y:565, 458×166px
│   ├── Text "Уютная спальня в стиле ардеко" (1:654) — 500×32px
│   └── Text description (1:655) — 458×110px
├── Frame 132 (1:656) — Project 3 text block — x:721, y:1013, 506×166px
│   ├── Text "Галерея ковров «Art de Vivre»" (1:657) — 471×32px
│   └── Text description (1:658) — 506×110px
├── Text "Посмотреть проект" (1:659) — x:721, y:495, 195×22px
├── Text "Посмотреть проект" (1:660) — x:721, y:947, 195×22px
├── Text "Посмотреть проект" (1:661) — x:721, y:1395, 195×22px
├── Rectangle 8 (1:662) — Image 1 — x:1, y:117, 690×400px
├── Rectangle 9 (1:663) — Image 2 — x:1, y:565, 690×400px
├── Rectangle 10 (1:664) — Image 3 — x:1, y:1013, 690×400px
├── Line 5 (1:665) — Divider — x:1, y:93, 1400×0px
├── Line 6 (1:666) — Divider — x:0, y:541, 1400×0px
├── Line 8 (1:667) — Divider — x:0, y:989, 1400×0px
├── Line 9 (1:668) — Divider — x:0, y:1437, 1400×0px
├── Frame 129 (1:669) — Arrow CTA 1 — x:1318, y:453, 60.167×60.167px
├── Frame 131 (1:672) — Arrow CTA 2 — x:1318, y:905, 60.167×60.167px
└── Frame 133 (1:675) — Arrow CTA 3 — x:1318, y:1353, 60.167×60.167px
```

---

## 2. Exact Coordinates (relative to section origin 0,0)

| Node | Element | X | Y | Width | Height |
|------|---------|---|---|-------|--------|
| 1:647 | Section frame | 0 | 0 | 1406 | 1437 |
| 1:648 | Section title "Наши проекты" | 817 | 0 | 584 | 58 |
| 1:649 | Label "портфолио" | 2 | 34 | 171 | 23 |
| 1:650 | Project 1 text block | 721 | 117 | 458 | 188 |
| 1:651 | Project 1 title | (in 1:650) | 0 | 447 | 32 |
| 1:652 | Project 1 description | (in 1:650) | 56 | 458 | 132 |
| 1:653 | Project 2 text block | 721 | 565 | 458 | 166 |
| 1:654 | Project 2 title | (in 1:653) | 0 | 500 | 32 |
| 1:655 | Project 2 description | (in 1:653) | 56 | 458 | 110 |
| 1:656 | Project 3 text block | 721 | 1013 | 506 | 166 |
| 1:657 | Project 3 title | (in 1:656) | 0 | 471 | 32 |
| 1:658 | Project 3 description | (in 1:656) | 56 | 506 | 110 |
| 1:659 | CTA "Посмотреть проект" (card 1) | 721 | 495 | 195 | 22 |
| 1:660 | CTA "Посмотреть проект" (card 2) | 721 | 947 | 195 | 22 |
| 1:661 | CTA "Посмотреть проект" (card 3) | 721 | 1395 | 195 | 22 |
| 1:662 | Image 1 | 1 | 117 | 690 | 400 |
| 1:663 | Image 2 | 1 | 565 | 690 | 400 |
| 1:664 | Image 3 | 1 | 1013 | 690 | 400 |
| 1:665 | Divider above card 1 | 1 | 93 | 1400 | 1 |
| 1:666 | Divider between card 1–2 | 0 | 541 | 1400 | 1 |
| 1:667 | Divider between card 2–3 | 0 | 989 | 1400 | 1 |
| 1:668 | Divider below card 3 | 0 | 1437 | 1400 | 1 |
| 1:669 | Arrow icon (card 1) | 1318 | 453 | 60.167 | 60.167 |
| 1:672 | Arrow icon (card 2) | 1318 | 905 | 60.167 | 60.167 |
| 1:675 | Arrow icon (card 3) | 1318 | 1353 | 60.167 | 60.167 |

---

## 3. Section Title Positioning

### "Наши проекты" (1:648)
- **Position**: x:817, y:0 (right-aligned within content area)
- **Font**: Zen Antique Regular
- **Size**: 80px
- **Color**: #191e39 (primary-dark)
- **Line height**: none (1)
- **Letter spacing**: default
- **Layout**: Title on right, label on left (row-reverse per SectionHeader)

### "портфолио" (1:649)
- **Position**: x:2, y:34 (left-aligned)
- **Font**: Inter Regular
- **Size**: 32px
- **Color**: #d3d3d3 (mid-gray)
- **Line height**: none (1)
- **Layout**: Label left of title in row-reverse layout

**Section header vertical spacing**: Title top at y:0, label top at y:34. Divider at y:93 (24px below label baseline).

---

## 4. Project Cards Layout

### Grid structure
- **Image column**: 690px width, 400px height
- **Gap (image → text)**: 31px (721 − 690 = 31)
- **Text column**: 458px width (project 1–2), 506px (project 3)
- **Total content width**: 690 + 31 + 458 = 1179px (project 1–2), 690 + 31 + 506 = 1227px (project 3)

### Vertical spacing between projects
| From | To | Distance |
|------|-----|----------|
| Divider 1 (y:93) | Card 1 top (y:117) | 24px |
| Card 1 image bottom (y:517) | Divider 2 (y:541) | 24px |
| Divider 2 (y:541) | Card 2 top (y:565) | 24px |
| Card 2 image bottom (y:965) | Divider 3 (y:989) | 24px |
| Divider 3 (y:989) | Card 3 top (y:1013) | 24px |
| Card 3 bottom (y:1413) | Divider 4 (y:1437) | 24px |

**Card internal padding**: 24px gap between title, description, and CTA (from get_design_context `gap-[24px]`).

---

## 5. Typography Specifications

| Element | Node | Font | Size | Weight | Tracking | Line Height | Color |
|--------|------|------|------|--------|----------|-------------|-------|
| Section title | 1:648 | Zen Antique | 80px | 400 | default | 1 | #191e39 |
| Section label | 1:649 | Inter | 32px | 400 | default | 1 | #d3d3d3 |
| Project title | 1:651, 1:654, 1:657 | Inter | 32px | 400 | default | 1 | #191e39 |
| Description | 1:652, 1:655, 1:658 | Inter | 16px | 400 | -0.48px | 1.4 | #191e39 |
| CTA "Посмотреть проект" | 1:659, 1:660, 1:661 | Inter | 20px | 400 | default | 1.1 | #191e39 |

**Design system mapping**:
- Section title: `--text-h1-fluid` (80px at 1440px), `font-display`, `text-primary-dark`
- Section label: `--text-footer-title-fluid` (32px), `text-mid-gray`
- Project title: `--text-xl` (32px), `text-primary`
- Description: `--text-md` (16px), `--tracking-xl` (-0.48px), `leading-[1.4]`
- CTA: `--text-lg` (20px), `leading-tight` (1.1)

---

## 6. Image Dimensions

| Node | Asset | Width | Height | Aspect | Source |
|------|-------|-------|--------|--------|--------|
| 1:662 | portfolio-1.jpg | 690px | 400px | 1.725:1 | /images/portfolio-1.jpg |
| 1:663 | portfolio-2.jpg | 690px | 400px | 1.725:1 | /images/portfolio-2.jpg |
| 1:664 | portfolio-3.jpg | 690px | 400px | 1.725:1 | /images/portfolio-3.jpg |

**Object fit**: `object-cover`  
**Placeholder**: `--color-image-placeholder` (#d9d9d9)

---

## 7. CTA Buttons with Arrows

### Text (1:659, 1:660, 1:661)
- **Content**: "Посмотреть проект"
- **Position**: x:721 (aligned with text block left edge)
- **Vertical**: y:495 (card 1), y:947 (card 2), y:1395 (card 3)
- **Typography**: Inter 20px, leading 1.1, #191e39

### Arrow icon (1:669, 1:672, 1:675)
- **Dimensions**: 60.167 × 60.167px
- **Position**: x:1318 (right edge of content)
- **Gap from text**: 1318 − (721 + 195) = 402px (arrow at far right)
- **Asset**: Circular frame with right-pointing arrow (Figma exports as image)
- **Implementation**: SVG circle + path; viewBox for 60×60

**Arrow icon structure** (from Figma):
- Circle: stroke, r≈29, stroke-width 2
- Path: right-pointing chevron (M25 20L35 30L25 40)
- Fill: currentColor (inherits text color)

---

## 8. Divider Lines (1:665, 1:666, 1:667, 1:668)

| Node | Y position | Width | Role |
|------|------------|-------|------|
| 1:665 | 93px | 1400px | Above first card |
| 1:666 | 541px | 1400px | Between card 1 and 2 |
| 1:667 | 989px | 1400px | Between card 2 and 3 |
| 1:668 | 1437px | 1400px | Below last card |

**Style**: 1px height, `--color-divider` (#e5e5e5)

---

## 9. Text Node Content (from get_design_context)

| Node | Content |
|------|---------|
| 1:648 | Наши проекты |
| 1:649 | портфолио |
| 1:651 | Интерьер загородного дома |
| 1:652 | Наша мебель разработана специально для рабочих пространств. Стулья имеют возможностью штабелирования и в два раза легче обычных школьных. Так же они имеют эластичную спинку и пружинят по высоте. Мы разработали модульные диваны и пуфы. С их помощью возможно составить многофункциональные композиции. |
| 1:654 | Уютная спальня в стиле ардеко |
| 1:655 | Наша серийная разработка. Проектирование началось с 2018 года.Было разработано более 5 версий модели: с разным наполнением электрики, отделкой и размерами. Три откидных ящика со встроенными розетками для того, чтобы спрятать провода и три выдвижных ящика для документов. |
| 1:657 | Галерея ковров «Art de Vivre» |
| 1:658 | Наши конструктора совместно с дизайнерами разрабатывают изделия от идеи до конечного результата. Комплексная отделка галереи ковров «Art De Vivre» где мы разработали стеновые панели со встроенным шкафом с подсветкой и электрикой, стол для работы менеджера, подиум для ковров с подсветкой. |
| 1:659, 1:660, 1:661 | Посмотреть проект |

---

## 10. Key Measurements Summary

| Measurement | Value |
|-------------|-------|
| Section width | 1406px (content), 1400px (dividers) |
| Section height | 1437px |
| Image dimensions | 690 × 400px |
| Image–text gap | 31px |
| Text block width | 458px (P1–2), 506px (P3) |
| Vertical gap (title–desc–CTA) | 24px |
| Divider–card gap | 24px |
| Arrow icon size | 60.167 × 60.167px |
| Section title | 80px, Zen Antique |
| Section label | 32px, #d3d3d3 |
| Project title | 32px |
| Description | 16px, tracking -0.48px, leading 1.4 |
| CTA text | 20px, leading 1.1 |

---

## 11. Svelte Implementation

```svelte
<script lang="ts">
	import SectionHeader from '$lib/components/molecules/SectionHeader.svelte';

	const projects = [
		{
			id: 1,
			image: '/images/portfolio-1.jpg',
			title: 'Интерьер загородного дома',
			description:
				'Наша мебель разработана специально для рабочих пространств. Стулья имеют возможностью штабелирования и в два раза легче обычных школьных. Так же они имеют эластичную спинку и пружинят по высоте. Мы разработали модульные диваны и пуфы. С их помощью возможно составить многофункциональные композиции.',
		},
		{
			id: 2,
			image: '/images/portfolio-2.jpg',
			title: 'Уютная спальня в стиле ардеко',
			description:
				'Наша серийная разработка. Проектирование началось с 2018 года.Было разработано более 5 версий модели: с разным наполнением электрики, отделкой и размерами. Три откидных ящика со встроенными розетками для того, чтобы спрятать провода и три выдвижных ящика для документов.',
		},
		{
			id: 3,
			image: '/images/portfolio-3.jpg',
			title: 'Галерея ковров «Art de Vivre»',
			description:
				'Наши конструктора совместно с дизайнерами разрабатывают изделия от идеи до конечного результата. Комплексная отделка галереи ковров «Art De Vivre» где мы разработали стеновые панели со встроенным шкафом с подсветкой и электрикой, стол для работы менеджера, подиум для ковров с подсветкой.',
		},
	];
</script>

<section
	class="py-[var(--section-padding-y-fluid)] px-[var(--container-padding-x)] max-w-[var(--max-width-content)] mx-auto overflow-x-hidden"
	data-testid="portfolio"
>
	<!-- Figma: 1:648 title right, 1:649 label left, row-reverse -->
	<SectionHeader label="портфолио" title="Наши проекты" layout="row-reverse" />

	<div class="flex flex-col">
		{#each projects as project, index}
			<!-- Figma: dividers 1:665–1:668, 24px gap -->
			<div class="border-b border-divider last:border-b-0">
				<!-- Figma: 690px image, 31px gap, 458px text (grid) -->
				<div
					class="grid grid-cols-1 xl:grid-cols-[690px_458px] xl:gap-[31px] items-start py-6 first:pt-0"
				>
					<!-- Figma: 1:662–1:664, 690×400px -->
					<div class="relative w-full max-w-[690px] h-[220px] sm:h-[300px] xl:h-[400px] order-1">
						<img
							src={project.image}
							alt={project.title}
							class="w-full h-full object-cover bg-[var(--color-image-placeholder)]"
						/>
					</div>

					<!-- Figma: 1:650, 1:653, 1:656 — 24px gap between title/desc/CTA -->
					<div class="flex flex-col gap-6 pt-4 xl:pt-0 order-2">
						<!-- Figma: 1:651, 1:654, 1:657 — 32px, leading-none -->
						<h3 class="text-primary text-xl font-normal leading-none">
							{project.title}
						</h3>
						<!-- Figma: 1:652, 1:655, 1:658 — 16px, tracking -0.48px, leading 1.4 -->
						<p class="text-primary text-md font-normal tracking-[var(--tracking-xl)] leading-[1.4]">
							{project.description}
						</p>
						<!-- Figma: 1:659–1:661 CTA + 1:669, 1:672, 1:675 arrow (60×60px) -->
						<a
							href="/projects/{project.id}"
							class="inline-flex items-center gap-2 text-primary text-lg font-normal leading-[1.1] hover:text-accent transition-colors min-h-[44px] py-2 group"
						>
							<span>Посмотреть проект</span>
							<svg
								class="w-[60px] h-[60px] shrink-0 group-hover:text-accent transition-colors"
								viewBox="0 0 60 60"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
								aria-hidden="true"
							>
								<circle cx="30" cy="30" r="29" stroke="currentColor" stroke-width="2" />
								<path
									d="M25 20L35 30L25 40"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
								/>
							</svg>
						</a>
					</div>
				</div>
			</div>
		{/each}
	</div>
</section>
```

**Design token notes**:
- `--text-xl` = 32px (project title)
- `--text-md` = 16px (description)
- `--text-lg` = 20px (CTA)
- `--tracking-xl` = -0.48px
- Figma uses #191e39; design system `text-primary` is #1c1c1c — use `text-primary-dark` if matching Figma exactly.

---

## 12. Figma Asset URLs (7-day expiry)

| Node | Asset | URL |
|------|-------|-----|
| 1:662 | portfolio-1.jpg | https://www.figma.com/api/mcp/asset/d19c089b-2ca8-4045-b16d-65f4b0f36c5b |
| 1:663 | portfolio-2.jpg | https://www.figma.com/api/mcp/asset/44b122dc-df28-42f3-9a53-1c22fdf35954 |
| 1:664 | portfolio-3.jpg | https://www.figma.com/api/mcp/asset/525822f4-ffd7-4723-9b39-18f8752ae58a |
| 1:669, 1:672, 1:675 | Arrow icon | https://www.figma.com/api/mcp/asset/00085025-9b73-438a-a291-055343795f18 |

Local assets already at `app/static/images/portfolio-1.jpg`, `portfolio-2.jpg`, `portfolio-3.jpg`.
