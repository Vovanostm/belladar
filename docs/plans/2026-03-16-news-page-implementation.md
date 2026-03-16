---
name: News Page Implementation
overview: Implement news article detail page using Bitrix24 mock pattern, matching Figma design pixel-perfect with SSR and dynamic routing.
todos:
  - id: types
    content: Add BlogPost interface to types.ts
    status: completed
  - id: fixtures
    content: Create blog-posts.ts with 8 sample articles
    status: completed
  - id: api
    content: Add getBlogPosts and getBlogPostBySlug functions
    status: completed
  - id: route
    content: Create news/[slug] route with server load
    status: completed
  - id: hero
    content: Build NewsHero component (1440×400px)
    status: completed
  - id: content
    content: Build NewsContent component (1166px, 136px offset)
    status: completed
  - id: button
    content: Build BackButton component (#d9812b)
    status: completed
  - id: products
    content: Add popular products section (4 cards)
    status: completed
  - id: footer
    content: Add Footer and finalize layout
    status: completed
  - id: styling
    content: Refine pixel-perfect measurements
    status: completed
  - id: verify
    content: Type check and test all routes
    status: completed
  - id: docs
    content: Save plan as documentation
    status: in_progress
isProject: false
---

# News Page Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build `/news/[slug]` page with server-side data loading from Bitrix24 mock, matching Figma export 1:1.

**Architecture:** SvelteKit SSR with dynamic routes (`/news/[slug]`), Bitrix24 mock fixtures for blog data, reuse existing components (Header, Footer, ProductCard), new components for article layout (NewsHero, NewsContent).

**Tech Stack:** SvelteKit 2, Svelte 5 Runes, TypeScript 5.7, Tailwind v4, Bitrix24 Mock Server

---

## Figma Design Specifications

**Source:** `figma/pages/desktop/news.html`

**Layout measurements:**
- Hero image: 1440×400px, positioned top:132px (below header)
- Content container: 1166px width, left:136px from edge
- Article title: top:602px, text-4xl (36px) Zen Antique, #1c1c1c
- Article date: top:575px, text-sm (14px) Inter, #1c1c1c
- Article body: top:725px, text-sm (14px) Inter, leading-5 (20px)
- Back button: top:948px, bg:#d9812b, px-5 py-4, 16px Onest
- Popular products title: top:1124px, left:20px, text-5xl (48px) Zen Antique
- Products grid: top:1210px, left:20px, 4 cards with gap-5

**Spacing calculations:**
- Title to body: 123px (725 - 602)
- Body to button: 223px (948 - 725)
- Button to products title: 176px (1124 - 948)
- Products title to grid: 86px (1210 - 1124)

---

## Task 1: Add BlogPost Type

**Files:**
- Modify: `app/src/lib/server/bitrix24/types.ts` (add after line 48)

**Step 1: Define BlogPost interface**

Add to `types.ts` after `Category` interface:

```typescript
export interface BlogPost {
	id: string;
	slug: string;
	title: string;
	content: string;
	excerpt: string;
	heroImage: string;
	publishedAt: string;
	author?: string;
	tags?: string[];
	active: boolean;
}
```

**Step 2: Type check**

```bash
cd app
pnpm run check
```

Expected: No errors, `BlogPost` type available for import

**Step 3: Commit**

```bash
git add app/src/lib/server/bitrix24/types.ts
git commit -m "feat: add BlogPost type for news articles"
```

---

## Task 2: Create Blog Post Mock Fixtures

**Files:**
- Create: `app/src/lib/server/bitrix24/mock/fixtures/blog-posts.ts`

**Step 1: Create fixtures file with sample articles**

Create `blog-posts.ts`:

```typescript
import type { BlogPost } from '../../types';

export const mockBlogPosts: BlogPost[] = [
	{
		id: '1',
		slug: 'trends-2025',
		title: 'Тренды интерьерного дизайна 2025',
		excerpt: 'Узнаём, что вам нравится, как вы живёте и о чём мечтаете.',
		content: `Узнаём, что вам нравится, как вы живёте и о чём мечтаете. Вы можете приехать в нашу студию, полистать каталоги, потрогать ткани, увидеть материалы вживую. Именно здесь рождается концепция вашего будущего пространства.

Наши дизайнеры создают визуальное решение, подбирают мебель, декор и освещение, чтобы всё выглядело гармонично. Мы подскажем лучшие сочетания, предложим готовые идеи и покажем, как ваш интерьер будет выглядеть до начала работ.

Мы берём на себя комплектацию, доставку и монтаж — от первых эскизов до финальной расстановки подушек. Вы просто наслаждаетесь процессом и результатом. Красиво, спокойно, по-настоящему.`,
		heroImage: '/images/blog-rectangle-15.jpg',
		publishedAt: '2025-01-01',
		author: 'Белледар',
		tags: ['дизайн', 'интерьер', 'тренды'],
		active: true
	},
	{
		id: '2',
		slug: 'choosing-furniture',
		title: 'Как выбрать идеальную мебель для гостиной',
		excerpt: 'Практические советы по выбору мебели для создания уютного пространства.',
		content: `Выбор мебели для гостиной — важный этап создания комфортного дома. Начните с планирования пространства: измерьте комнату, отметьте расположение окон, дверей и розеток.

Определите функциональность зоны. Гостиная может быть местом для отдыха, приёма гостей, работы или всего вместе. От этого зависит выбор мебели: диван, кресла, журнальный столик, стеллажи.

Цветовая гамма и стиль должны гармонировать с общим интерьером квартиры. Классика, минимализм, скандинавский стиль — выбирайте то, что отражает ваш характер и создаёт нужную атмосферу.`,
		heroImage: '/images/blog-rectangle-16.jpg',
		publishedAt: '2024-12-15',
		author: 'Белледар',
		tags: ['мебель', 'гостиная', 'советы'],
		active: true
	},
	{
		id: '3',
		slug: 'minimalist-decor',
		title: 'Декор в стиле минимализм: простота и элегантность',
		excerpt: 'Как создать стильный интерьер с минимальным количеством вещей.',
		content: `Минимализм — это не просто модный тренд, а философия жизни. В интерьере он проявляется через простые формы, нейтральные цвета и отсутствие лишних деталей.

Основные принципы: много света, открытое пространство, функциональная мебель. Каждый предмет должен иметь своё назначение. Декор сводится к минимуму — одна-две картины, ваза, растение.

Цветовая палитра строится на белом, сером, бежевом. Акценты добавляются через текстуры: дерево, камень, металл, текстиль. Главное — создать ощущение лёгкости и свободы.`,
		heroImage: '/images/blog-rectangle-17.jpg',
		publishedAt: '2024-12-10',
		author: 'Белледар',
		tags: ['минимализм', 'декор', 'стиль'],
		active: true
	},
	{
		id: '4',
		slug: 'color-psychology',
		title: 'Психология цвета в интерьере',
		excerpt: 'Как цвета влияют на настроение и атмосферу в доме.',
		content: `Цвет в интерьере — мощный инструмент создания атмосферы. Тёплые оттенки (красный, оранжевый, жёлтый) активизируют, холодные (синий, зелёный, фиолетовый) успокаивают.

Белый расширяет пространство, делает комнату светлее. Серый — универсальная база для любого стиля. Чёрный добавляет глубину и драматизм, но требует осторожности.

Для спальни выбирайте пастельные, расслабляющие тона. Для кухни и гостиной — более яркие, энергичные. Детская комната может быть насыщенной, но не агрессивной.`,
		heroImage: '/images/about-image-1.jpg',
		publishedAt: '2024-12-05',
		author: 'Белледар',
		tags: ['цвет', 'психология', 'атмосфера'],
		active: true
	},
	{
		id: '5',
		slug: 'lighting-design',
		title: 'Освещение как элемент дизайна',
		excerpt: 'Правила создания многоуровневого освещения в интерьере.',
		content: `Свет — основа любого интерьера. Правильное освещение преображает пространство, создаёт настроение, подчёркивает архитектуру и декор.

Три уровня освещения: общее (потолочные светильники), локальное (настольные лампы, бра), акцентное (подсветка картин, ниш, полок). Все три должны работать вместе.

Выбирайте температуру света: тёплый (2700-3000K) для жилых комнат, нейтральный (4000K) для рабочих зон, холодный (5000K+) для ванной и гардероба. Диммеры позволяют регулировать яркость под задачу.`,
		heroImage: '/images/about-image-2.jpg',
		publishedAt: '2024-11-28',
		author: 'Белледар',
		tags: ['освещение', 'дизайн', 'свет'],
		active: true
	},
	{
		id: '6',
		slug: 'small-space-tricks',
		title: 'Маленькая квартира: приёмы визуального расширения',
		excerpt: 'Как сделать небольшое пространство функциональным и просторным.',
		content: `Маленькая площадь — не приговор. С правильными дизайнерскими решениями даже 30 квадратных метров станут комфортным домом.

Первое правило — светлые стены и потолок. Зеркала удваивают пространство, особенно напротив окна. Многофункциональная мебель экономит место: раскладной диван, стол-трансформер, кровать с ящиками.

Вертикальное хранение освобождает пол: стеллажи до потолка, подвесные полки, антресоли. Минимум мебели, максимум света, чёткое зонирование — и квартира заиграет по-новому.`,
		heroImage: '/images/portfolio-rectangle-1.jpg',
		publishedAt: '2024-11-20',
		author: 'Белледар',
		tags: ['маленькая квартира', 'дизайн', 'хранение'],
		active: true
	},
	{
		id: '7',
		slug: 'eco-materials',
		title: 'Экологичные материалы в интерьере',
		excerpt: 'Здоровый дом начинается с правильного выбора материалов.',
		content: `Экологичность интерьера — это безопасность для здоровья и забота о природе. Выбирайте натуральные материалы: дерево, камень, керамику, хлопок, лён, шерсть.

Избегайте токсичных красок и лаков. Обращайте внимание на сертификаты: FSC для дерева, GOTS для текстиля, Green Guard для мебели. Вентиляция и очистители воздуха — обязательные элементы.

Экодизайн — это долговечность, ремонтопригодность, возможность вторичного использования. Покупайте качественные вещи, которые прослужат десятилетия, а не сезон.`,
		heroImage: '/images/portfolio-rectangle-2.jpg',
		publishedAt: '2024-11-15',
		author: 'Белледар',
		tags: ['экология', 'материалы', 'здоровье'],
		active: true
	},
	{
		id: '8',
		slug: 'bedroom-design',
		title: 'Спальня мечты: создание идеального места для отдыха',
		excerpt: 'Секреты комфортной и стильной спальни.',
		content: `Спальня — святая святых дома. Здесь мы восстанавливаем силы, поэтому каждая деталь важна. Начните с кровати: качественный матрас, удобное изголовье, приятное постельное бельё.

Цветовая гамма должна быть успокаивающей: пастельные тона, природные оттенки. Освещение — мягкое, с возможностью регулировки. Плотные шторы блокируют свет и шум.

Минимум техники, максимум комфорта. Тумбочки, торшеры, уютный плед, комнатные растения. Создайте атмосферу уединения и спокойствия.`,
		heroImage: '/images/portfolio-rectangle-3.jpg',
		publishedAt: '2024-11-10',
		author: 'Белледар',
		tags: ['спальня', 'отдых', 'комфорт'],
		active: true
	}
];
```

**Step 2: Type check**

```bash
cd app
pnpm run check
```

Expected: No errors, imports resolve correctly

**Step 3: Commit**

```bash
git add app/src/lib/server/bitrix24/mock/fixtures/blog-posts.ts
git commit -m "feat: add blog post mock fixtures with 8 articles"
```

---

## Task 3: Add Blog API Functions

**Files:**
- Modify: `app/src/lib/server/bitrix24/catalog.ts` (add at end of file)

**Step 1: Add getBlogPosts function**

Add to end of `catalog.ts`:

```typescript
import { mockBlogPosts } from './mock/fixtures/blog-posts';
import type { BlogPost } from './types';

export async function getBlogPosts(options?: {
	limit?: number;
	tag?: string;
}): Promise<BlogPost[]> {
	const mode = process.env.BITRIX24_MODE || 'mock';

	if (mode === 'mock') {
		let posts = mockBlogPosts.filter((p) => p.active);

		if (options?.tag) {
			posts = posts.filter((p) => p.tags?.includes(options.tag));
		}

		posts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

		if (options?.limit) {
			posts = posts.slice(0, options.limit);
		}

		await simulateDelay();
		return posts;
	}

	throw new Error('Bitrix24 blog API not implemented');
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
	const mode = process.env.BITRIX24_MODE || 'mock';

	if (mode === 'mock') {
		await simulateDelay();
		const post = mockBlogPosts.find((p) => p.slug === slug && p.active);
		return post || null;
	}

	throw new Error('Bitrix24 blog API not implemented');
}
```

**Step 2: Type check**

```bash
cd app
pnpm run check
```

Expected: No errors

**Step 3: Test functions in Node REPL**

```bash
cd app
node --loader tsx
```

```javascript
const { getBlogPosts, getBlogPostBySlug } = await import('./src/lib/server/bitrix24/catalog.ts');
const posts = await getBlogPosts({ limit: 3 });
console.log(posts.map(p => p.title));
const post = await getBlogPostBySlug('trends-2025');
console.log(post?.title);
```

Expected: Returns 3 posts, single post by slug

**Step 4: Commit**

```bash
git add app/src/lib/server/bitrix24/catalog.ts
git commit -m "feat: add getBlogPosts and getBlogPostBySlug functions"
```

---

## Task 4: Create News Route Structure

**Files:**
- Create: `app/src/routes/news/[slug]/+page.server.ts`
- Create: `app/src/routes/news/[slug]/+page.svelte`

**Step 1: Create server load function**

Create `+page.server.ts`:

```typescript
import { getBlogPostBySlug, getProducts } from '$lib/server/bitrix24/catalog';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const post = await getBlogPostBySlug(params.slug);

	if (!post || !post.active) {
		throw error(404, 'Статья не найдена');
	}

	const popularProducts = await getProducts({
		sort: 'popularity',
		limit: 4
	});

	return {
		post,
		popularProducts
	};
};
```

**Step 2: Create page component skeleton**

Create `+page.svelte`:

```svelte
<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';

	let { data }: { data: PageData } = $props();
	const { post, popularProducts } = data;
</script>

<svelte:head>
	<title>{post.title} — Белледар</title>
	<meta name="description" content={post.excerpt} />
</svelte:head>

<div class="min-h-screen bg-white">
	<Header />

	<main>
		<h1>{post.title}</h1>
		<p>{post.publishedAt}</p>
		<div>{@html post.content}</div>
	</main>
</div>
```

**Step 3: Test route access**

```bash
cd app
pnpm run dev
```

Open: http://localhost:5674/news/trends-2025

Expected: Page loads with title, date, content (unstyled)

**Step 4: Commit**

```bash
git add app/src/routes/news/[slug]/+page.server.ts app/src/routes/news/[slug]/+page.svelte
git commit -m "feat: add news detail route with server-side loading"
```

---

## Task 5: Build NewsHero Component

**Files:**
- Create: `app/src/lib/components/NewsHero.svelte`

**Step 1: Create component matching Figma specs**

Create `NewsHero.svelte`:

```svelte
<script lang="ts">
	interface Props {
		imageUrl: string;
		imageAlt: string;
	}

	let { imageUrl, imageAlt }: Props = $props();
</script>

<section
	class="w-[1440px] h-[400px] relative overflow-hidden"
	data-layer="hero-image"
	data-testid="news-hero"
>
	<img
		src={imageUrl}
		alt={imageAlt}
		class="w-full h-full object-cover"
		loading="eager"
	/>
</section>
```

**Step 2: Import and test in page**

Modify `+page.svelte`:

```svelte
<script lang="ts">
	import NewsHero from '$lib/components/NewsHero.svelte';
	// ... rest
</script>

<main>
	<NewsHero imageUrl={post.heroImage} imageAlt={post.title} />
	<!-- rest -->
</main>
```

**Step 3: Visual check**

Open: http://localhost:5674/news/trends-2025

Expected: Full-width hero image, 400px height, covers properly

**Step 4: Commit**

```bash
git add app/src/lib/components/NewsHero.svelte app/src/routes/news/[slug]/+page.svelte
git commit -m "feat: add NewsHero component with exact Figma dimensions"
```

---

## Task 6: Build NewsContent Component

**Files:**
- Create: `app/src/lib/components/NewsContent.svelte`

**Step 1: Create component with Figma layout specs**

Create `NewsContent.svelte`:

```svelte
<script lang="ts">
	interface Props {
		title: string;
		date: string;
		content: string;
	}

	let { title, date, content }: Props = $props();

	function formatDate(dateStr: string): string {
		const [year, month, day] = dateStr.split('-');
		return `${day}.${month}.${year}`;
	}
</script>

<article
	class="w-[1166px] mx-auto"
	style="padding-left: 116px;"
	data-layer="article-content"
	data-testid="news-content"
>
	<!-- Date above title -->
	<p
		class="text-sm font-normal font-['Inter'] text-[#1c1c1c] mb-[27px]"
		data-layer="date"
	>
		{formatDate(date)}
	</p>

	<!-- Title -->
	<h1
		class="text-4xl font-normal font-['Zen_Antique'] leading-10 text-[#1c1c1c] mb-[123px]"
		data-layer="title"
	>
		{title}
	</h1>

	<!-- Body content -->
	<div
		class="text-sm font-normal font-['Inter'] leading-5 text-[#1c1c1c] whitespace-pre-line"
		data-layer="body"
	>
		{content}
	</div>
</article>
```

**Step 2: Import in page**

Modify `+page.svelte`:

```svelte
<script lang="ts">
	import NewsContent from '$lib/components/NewsContent.svelte';
	// ... rest
</script>

<main>
	<NewsHero imageUrl={post.heroImage} imageAlt={post.title} />
	<NewsContent title={post.title} date={post.publishedAt} content={post.content} />
</main>
```

**Step 3: Visual check against Figma**

Measurements to verify:
- Container width: 1166px
- Left padding: 116px (results in 136px from viewport edge with 20px margin)
- Title font: 36px Zen Antique, #1c1c1c
- Date font: 14px Inter, #1c1c1c
- Body font: 14px Inter, leading-5 (20px)
- Title to body gap: 123px

**Step 4: Commit**

```bash
git add app/src/lib/components/NewsContent.svelte app/src/routes/news/[slug]/+page.svelte
git commit -m "feat: add NewsContent component with exact Figma spacing"
```

---

## Task 7: Build BackButton Component

**Files:**
- Create: `app/src/lib/components/BackButton.svelte`

**Step 1: Create button component**

Create `BackButton.svelte`:

```svelte
<script lang="ts">
	import ArrowUpRightDiagonal from '$lib/components/icons/ArrowUpRightDiagonal.svelte';

	interface Props {
		href?: string;
		text?: string;
	}

	let { href = '/', text = 'Вернуться на главную' }: Props = $props();
</script>

<div
	class="w-[1166px] mx-auto"
	style="padding-left: 116px; margin-top: 223px;"
	data-layer="back-button-container"
>
	<a
		{href}
		class="inline-flex items-center gap-2.5 px-5 py-4 bg-[#d9812b] text-white text-base font-normal font-['Onest'] leading-5 hover:bg-[#c77424] transition-colors"
		data-layer="back-button"
		data-testid="back-button"
	>
		{text}
		<div class="w-[15px] h-[15px]">
			<ArrowUpRightDiagonal class="w-full h-full text-white" />
		</div>
	</a>
</div>
```

**Step 2: Import in page**

Modify `+page.svelte`:

```svelte
<script lang="ts">
	import BackButton from '$lib/components/BackButton.svelte';
	// ... rest
</script>

<main>
	<NewsHero imageUrl={post.heroImage} imageAlt={post.title} />
	<NewsContent title={post.title} date={post.publishedAt} content={post.content} />
	<BackButton />
</main>
```

**Step 3: Visual check**

Verify:
- Button position: 223px below body text
- Background: #d9812b (orange-500)
- Padding: 20px horizontal, 16px vertical
- Font: 16px Onest, white
- Arrow icon: 15×15px, white

**Step 4: Commit**

```bash
git add app/src/lib/components/BackButton.svelte app/src/routes/news/[slug]/+page.svelte
git commit -m "feat: add BackButton component with Figma styling"
```

---

## Task 8: Add Popular Products Section

**Files:**
- Modify: `app/src/routes/news/[slug]/+page.svelte`

**Step 1: Add products section markup**

Update `+page.svelte`:

```svelte
<script lang="ts">
	import ProductCard from '$lib/components/ProductCard.svelte';
	// ... rest
</script>

<main>
	<NewsHero imageUrl={post.heroImage} imageAlt={post.title} />
	<NewsContent title={post.title} date={post.publishedAt} content={post.content} />
	<BackButton />

	<!-- Popular Products Section -->
	<section
		class="px-5 mt-[176px]"
		data-layer="popular-products"
		data-testid="popular-products"
	>
		<h2
			class="text-5xl font-normal font-['Zen_Antique'] leading-[50px] text-[#1c1c1c] mb-[86px]"
			data-layer="section-title"
		>
			Популярные товары
		</h2>

		<div
			class="grid grid-cols-4 gap-5"
			data-layer="products-grid"
		>
			{#each popularProducts as product}
				<ProductCard
					id={product.id}
					name={product.name}
					price={product.price}
					imageUrl={product.images[0]}
					categoryName={product.categoryName || ''}
					article={product.article}
				/>
			{/each}
		</div>
	</section>
</main>
```

**Step 2: Verify ProductCard import**

Check if `ProductCard.svelte` exists and exports match:

```bash
cd app
grep -n "interface Props" src/lib/components/ProductCard.svelte
```

Expected: Props interface with `id`, `name`, `price`, `imageUrl`, `categoryName`, `article`

**Step 3: Visual check**

Verify:
- Section top margin: 176px (from button)
- Title: 48px Zen Antique, #1c1c1c
- Title to grid gap: 86px
- Grid: 4 columns, 20px gap

**Step 4: Commit**

```bash
git add app/src/routes/news/[slug]/+page.svelte
git commit -m "feat: add popular products section to news page"
```

---

## Task 9: Add Footer and Final Layout

**Files:**
- Modify: `app/src/routes/news/[slug]/+page.svelte`

**Step 1: Import Footer component**

Update `+page.svelte`:

```svelte
<script lang="ts">
	import Footer from '$lib/components/Footer.svelte';
	// ... rest
</script>

<div class="min-h-screen bg-white">
	<Header />

	<main class="mt-[132px]">
		<NewsHero imageUrl={post.heroImage} imageAlt={post.title} />
		<NewsContent title={post.title} date={post.publishedAt} content={post.content} />
		<BackButton />

		<!-- Popular Products Section -->
		<section class="px-5 mt-[176px] mb-[175px]">
			<!-- products grid -->
		</section>
	</main>

	<Footer />
</div>
```

**Step 2: Check Footer spacing**

From Figma:
- Footer top position: 1769px
- Products grid ends: ~1594px (1210 + 335 card height + 49 card content)
- Gap: ~175px

Verify: `mb-[175px]` on products section creates correct spacing

**Step 3: Visual check full page**

Open: http://localhost:5674/news/trends-2025

Scroll through page:
1. Header at top
2. Hero image (400px)
3. Content (title, date, body)
4. Back button
5. Popular products (4 cards)
6. Footer

**Step 4: Commit**

```bash
git add app/src/routes/news/[slug]/+page.svelte
git commit -m "feat: add Footer and finalize news page layout"
```

---

## Task 10: Pixel-Perfect Styling Refinements

**Files:**
- Modify: `app/src/lib/components/NewsContent.svelte`
- Modify: `app/src/lib/components/NewsHero.svelte`

**Step 1: Fine-tune NewsContent positioning**

The container should be offset from left edge by exactly 136px (Figma spec).

Update `NewsContent.svelte`:

```svelte
<article
	class="w-[1166px] relative"
	style="margin-left: 136px; margin-top: 443px;"
	data-layer="article-content"
	data-testid="news-content"
>
	<!-- Date: 27px below hero image baseline (602 - 575) -->
	<p
		class="text-sm font-normal font-['Inter'] text-[#1c1c1c] mb-[27px]"
		data-layer="date"
	>
		{formatDate(date)}
	</p>

	<!-- Title: 36px font, 40px line-height -->
	<h1
		class="text-[36px] font-normal font-['Zen_Antique'] leading-[40px] text-[#1c1c1c] mb-[123px]"
		data-layer="title"
	>
		{title}
	</h1>

	<!-- Body: 14px font, 20px line-height, preserve newlines -->
	<div
		class="text-[14px] font-normal font-['Inter'] leading-[20px] text-[#1c1c1c] whitespace-pre-line"
		data-layer="body"
	>
		{content}
	</div>
</article>
```

**Step 2: Fine-tune BackButton positioning**

Update `BackButton.svelte`:

```svelte
<div
	class="relative"
	style="margin-left: 136px; margin-top: 223px;"
	data-layer="back-button-container"
>
	<a
		{href}
		class="inline-flex items-center gap-2.5 px-5 py-4 bg-[#d9812b] text-white text-[16px] font-normal font-['Onest'] leading-[20px] hover:bg-[#c77424] transition-colors"
		data-layer="back-button"
		data-testid="back-button"
	>
		{text}
		<div class="w-[15px] h-[15px] shrink-0">
			<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path d="M0.832153 0.832031L14.1468 14.1467" stroke="white" stroke-width="1.66434" stroke-linecap="round" stroke-linejoin="round" />
				<path d="M14.1468 0.832031V14.1467H0.832153" stroke="white" stroke-width="1.66434" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</div>
	</a>
</div>
```

**Step 3: Adjust popular products positioning**

Update `+page.svelte` products section:

```svelte
<section
	class="relative"
	style="margin-left: 20px; margin-top: 176px; margin-bottom: 175px;"
	data-layer="popular-products"
	data-testid="popular-products"
>
	<h2
		class="text-[48px] font-normal font-['Zen_Antique'] leading-[50px] text-[#1c1c1c] mb-[86px]"
		data-layer="section-title"
	>
		Популярные товары
	</h2>

	<div class="flex gap-5" data-layer="products-grid">
		{#each popularProducts as product}
			<div class="w-[335px]">
				<ProductCard
					id={product.id}
					name={product.name}
					price={product.price}
					imageUrl={product.images[0]}
					categoryName={product.categoryName || ''}
					article={product.article}
				/>
			</div>
		{/each}
	</div>
</section>
```

**Step 4: Visual comparison with Figma**

Open Figma export and dev page side-by-side:
- Figma: `figma/pages/desktop/news.html`
- Dev: http://localhost:5674/news/trends-2025

Compare:
- [ ] Hero height: 400px
- [ ] Content left offset: 136px
- [ ] Title size: 36px
- [ ] Date size: 14px
- [ ] Body line-height: 20px
- [ ] Button background: #d9812b
- [ ] Products grid: 4 cards, 20px gap

**Step 5: Commit**

```bash
git add app/src/lib/components/NewsContent.svelte app/src/lib/components/BackButton.svelte app/src/routes/news/[slug]/+page.svelte
git commit -m "feat: refine pixel-perfect measurements from Figma"
```

---

## Task 11: Type Check and Final Verification

**Files:**
- All created/modified files

**Step 1: Run TypeScript type check**

```bash
cd app
pnpm run check
```

Expected: No errors, all types resolve correctly

**Step 2: Test multiple article routes**

Open browser and test all article slugs:
- http://localhost:5674/news/trends-2025
- http://localhost:5674/news/choosing-furniture
- http://localhost:5674/news/minimalist-decor
- http://localhost:5674/news/invalid-slug (should 404)

Expected: All valid slugs load, invalid shows 404 error page

**Step 3: Test server-side rendering**

```bash
curl http://localhost:5674/news/trends-2025 | grep "<h1"
```

Expected: HTML contains title in response (SSR working)

**Step 4: Verify image loading**

Check browser network tab:
- Hero images load from `/images/blog-*`
- Product images load from `/images/products/*`
- No 404 errors

**Step 5: Create summary commit**

```bash
git add .
git commit -m "feat: complete news page implementation with Figma 1:1 design"
```

---

## Task 12: Documentation

**Files:**
- Create: `docs/plans/2026-03-16-news-page-implementation.md`

**Step 1: Save this plan as documentation**

Copy this entire plan to the docs folder for future reference.

**Step 2: Update AGENTS.md if needed**

Check if routing pattern needs documentation:

```bash
cd /Users/vovanostm/learn/sub-dev/belledar
grep "news" AGENTS.md
```

If not mentioned, add section about news routes.

**Step 3: Commit documentation**

```bash
git add docs/plans/2026-03-16-news-page-implementation.md
git commit -m "docs: add news page implementation plan"
```

---

## Verification Checklist

After completing all tasks, verify:

- [ ] Type check passes: `pnpm run check`
- [ ] Dev server runs: `pnpm run dev`
- [ ] Route accessible: http://localhost:5674/news/trends-2025
- [ ] All 8 articles load correctly
- [ ] Invalid slug returns 404
- [ ] Hero image renders (1440×400px)
- [ ] Content positioned at 136px from left
- [ ] Title: 36px Zen Antique
- [ ] Date: 14px Inter, formatted DD.MM.YYYY
- [ ] Body: 14px Inter, 20px line-height
- [ ] Back button: #d9812b, arrow icon
- [ ] Popular products: 4 cards, 20px gap
- [ ] Footer renders correctly
- [ ] SSR works (curl shows full HTML)
- [ ] All commits have semantic messages
- [ ] No console errors or warnings

---

## Future Enhancements

**Not in scope for initial implementation:**

1. **News list page** (`/news`) - Grid of all articles
2. **Pagination** - Load more articles
3. **Category filtering** - Filter by tags
4. **Search** - Full-text search across articles
5. **Related articles by tags** - Instead of popular products
6. **Markdown support** - Rich content formatting
7. **SEO meta tags** - OpenGraph, Twitter cards
8. **Social sharing** - Share buttons
9. **Comments** - User comments via Disqus or custom
10. **Reading time estimate** - Calculate from word count

These can be added incrementally after base functionality is validated.