# About Page Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement `/about` route page matching Figma export 1:1 with shared contact data across all components.

**Architecture:** Create new SvelteKit route at `/about`, extract contact data to shared module `$lib/data/contacts.ts`, refactor existing Footer and Contacts components to use shared data, implement pixel-perfect layout matching Figma specifications.

**Tech Stack:** SvelteKit 2, Svelte 5 Runes, TypeScript 5.7, Tailwind v4, existing icon components

---

## Task 1: Create Shared Contact Data Module

**Files:**
- Create: `app/src/lib/data/contacts.ts`

**Step 1: Create data directory**

```bash
cd app/src/lib
mkdir -p data
```

**Step 2: Write contact data module**

Create `app/src/lib/data/contacts.ts`:

```typescript
export const contactData = {
	phones: [
		{ number: '8 (985) 923 90 39', display: '8 (985) 923 90 39' },
		{ number: '8 (495) 923 90 39', display: '8 (495) 923 90 39' }
	],
	email: 'mail@mail.ru',
	address: {
		full: 'Москва, Винницкая, дом 8, корпус 3',
		city: 'Москва',
		street: 'Винницкая, дом 8, корпус 3'
	},
	hours: 'С 11:00 до 20:00',
	company: 'BELLEDAR'
};
```

**Step 3: Verify TypeScript compilation**

```bash
cd app
pnpm run check
```

Expected: 0 errors

**Step 4: Commit**

```bash
git add app/src/lib/data/contacts.ts
git commit -m "feat: add shared contact data module"
```

---

## Task 2: Create About Page Route

**Files:**
- Create: `app/src/routes/about/+page.svelte`

**Step 1: Create route directory**

```bash
cd app/src/routes
mkdir about
```

**Step 2: Extract text content from Figma HTML**

From `figma/pages/desktop/about.html` lines 693-701, extract the text content:

```
Heading: "О нас"

Body text:
"Узнаём, что вам нравится, как вы живёте и о чём мечтаете. Вы можете приехать в нашу студию, полистать каталоги, потрогать ткани, увидеть материалы вживую. Именно здесь рождается концепция вашего будущего пространства.
Наши дизайнеры создают визуальное решение, подбирают мебель, декор и освещение, чтобы всё выглядело гармонично. Мы подскажем лучшие сочетания, предложим готовые идеи и покажем, как ваш интерьер будет выглядеть до начала работ.
Мы берём на себя комплектацию, доставку и монтаж — от первых эскизов до финальной расстановки подушек. Вы просто наслаждаетесь процессом и результатом. Красиво, спокойно, по-настоящему."
```

**Step 3: Write About page component**

Create `app/src/routes/about/+page.svelte`:

```svelte
<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import ArrowDownRight from '$lib/components/icons/ArrowDownRight.svelte';
	import Phone from '$lib/components/icons/Phone.svelte';
	import { contactData } from '$lib/data/contacts';
</script>

<svelte:head>
	<title>О нас - Belledar</title>
</svelte:head>

<Header />

<!-- Content section -->
<section class="bg-white pt-[183px] pb-[98px]">
	<div class="max-w-[1440px] mx-auto px-5">
		<div class="ml-[118px] max-w-[1164px]">
			<h1
				class="text-slate-800 text-4xl font-normal leading-10 mb-[67px]"
				style="font-family: 'Zen Antique', serif;"
			>
				О нас
			</h1>

			<p
				class="text-slate-800 text-sm font-normal leading-5"
				style="font-family: 'Inter', system-ui, sans-serif;"
			>
				Узнаём, что вам нравится, как вы живёте и о чём мечтаете. Вы можете приехать в нашу студию,
				полистать каталоги, потрогать ткани, увидеть материалы вживую. Именно здесь рождается
				концепция вашего будущего пространства.<br />
				Наши дизайнеры создают визуальное решение, подбирают мебель, декор и освещение, чтобы всё
				выглядело гармонично. Мы подскажем лучшие сочетания, предложим готовые идеи и покажем, как ваш
				интерьер будет выглядеть до начала работ.<br />
				Мы берём на себя комплектацию, доставку и монтаж — от первых эскизов до финальной расстановки
				подушек. Вы просто наслаждаетесь процессом и результатом. Красиво, спокойно, по-настоящему.
			</p>

			<a
				href="/catalog"
				class="inline-flex items-center gap-2.5 px-5 py-4 bg-orange-500 text-white text-base font-normal leading-5 mt-[98px] hover:opacity-80 transition-opacity"
				style="font-family: 'Onest', sans-serif;"
			>
				Перейти в каталог
				<ArrowDownRight class="w-[15px] h-[15px]" />
			</a>
		</div>
	</div>
</section>

<!-- Contact section -->
<section class="bg-white pt-[80px] pb-[100px]">
	<div class="max-w-[1440px] mx-auto px-5">
		<div class="ml-[118px] flex gap-[27px]">
			<!-- Left: Contact info -->
			<div class="w-[572px] flex flex-col gap-10">
				<h2
					class="text-slate-800 text-7xl font-normal leading-[80px]"
					style="font-family: 'Zen Antique', serif;"
				>
					Контакты
				</h2>

				<div class="flex flex-col gap-5">
					<div
						class="text-neutral-300 text-3xl font-normal leading-8"
						style="font-family: 'Inter', system-ui, sans-serif;"
					>
						{contactData.company}
					</div>
					<div
						class="text-slate-800 text-base font-semibold leading-4"
						style="font-family: 'Inter', system-ui, sans-serif;"
					>
						{contactData.address.full}
					</div>
					<div
						class="text-slate-800 text-base font-semibold leading-4"
						style="font-family: 'Inter', system-ui, sans-serif;"
					>
						{contactData.hours}
					</div>
				</div>

				<div class="inline-flex gap-5">
					{#each contactData.phones as phone}
						<button
							class="py-2.5 rounded-[50px] outline outline-1 outline-offset-[-1px] outline-slate-800 flex items-center gap-[5px]"
						>
							<Phone class="w-4 h-4 text-slate-800" />
							<span
								class="text-slate-800 text-base font-normal leading-4"
								style="font-family: 'Inter', system-ui, sans-serif;"
							>
								{phone.display}
							</span>
						</button>
					{/each}
				</div>

				<a
					href="/contacts"
					class="inline-flex items-center gap-2.5 text-slate-800 text-base font-normal leading-5 hover:opacity-80 transition-opacity"
					style="font-family: 'Onest', sans-serif;"
				>
					Оставить заявку на дизайн
					<ArrowDownRight class="w-[15px] h-[15px]" />
				</a>
			</div>

			<!-- Right: Image -->
			<img
				src="https://placehold.co/573x333"
				alt="Контакты Белледар"
				class="w-[573px] h-[333px] object-cover"
			/>
		</div>
	</div>
</section>

<Footer />
```

**Step 4: Verify TypeScript compilation**

```bash
cd app
pnpm run check
```

Expected: 0 errors

**Step 5: Test in browser**

```bash
cd app
pnpm run dev
```

Navigate to `http://localhost:5674/about`

Expected: Page renders with Header, content section, contact section, Footer

**Step 6: Commit**

```bash
git add app/src/routes/about/+page.svelte
git commit -m "feat: add about page route with contact section"
```

---

## Task 3: Refactor Footer to Use Shared Contact Data

**Files:**
- Modify: `app/src/lib/components/Footer.svelte`
- Reference: `app/src/lib/data/contacts.ts`

**Step 1: Read current Footer implementation**

```bash
cat app/src/lib/components/Footer.svelte
```

**Step 2: Add import for contactData**

At the top of the `<script>` block in `Footer.svelte`, add:

```typescript
import { contactData } from '$lib/data/contacts';
```

**Step 3: Replace hardcoded phone numbers**

Find lines with phone numbers (search for "+7 921 123 13 12" or "79211231312"):

Replace:
```svelte
<div>+7 921 123 13 12</div>
<div>+7 921 123 13 12</div>
```

With:
```svelte
{#each contactData.phones as phone}
	<div>{phone.display}</div>
{/each}
```

**Step 4: Replace hardcoded email**

Find line with "mail@mail.ru":

Replace:
```svelte
<div>mail@mail.ru</div>
```

With:
```svelte
<div>{contactData.email}</div>
```

**Step 5: Replace hardcoded address**

Find lines with address text:

Replace:
```svelte
<div>Российская Федерация<br />123123 г. Москва ул. Ленина, 1</div>
```

With:
```svelte
<div>{contactData.address.full}</div>
```

**Step 6: Replace hardcoded hours**

Find lines with hours:

Replace hardcoded hours with:
```svelte
<div>{contactData.hours}</div>
```

**Step 7: Verify TypeScript compilation**

```bash
cd app
pnpm run check
```

Expected: 0 errors

**Step 8: Test in browser**

```bash
cd app
pnpm run dev
```

Navigate to `http://localhost:5674` and scroll to footer

Expected: Phone numbers, email, address, hours display correctly

**Step 9: Commit**

```bash
git add app/src/lib/components/Footer.svelte
git commit -m "refactor: use shared contact data in Footer"
```

---

## Task 4: Refactor Contacts Component to Use Shared Contact Data

**Files:**
- Modify: `app/src/lib/components/Contacts.svelte`
- Reference: `app/src/lib/data/contacts.ts`

**Step 1: Read current Contacts implementation**

```bash
cat app/src/lib/components/Contacts.svelte
```

**Step 2: Add import for contactData**

At the top of the `<script>` block in `Contacts.svelte`, add:

```typescript
import { contactData } from '$lib/data/contacts';
```

**Step 3: Replace hardcoded phone numbers**

Find phone number buttons and replace with:

```svelte
{#each contactData.phones as phone}
	<button class="...">
		<Phone class="..." />
		<span>{phone.display}</span>
	</button>
{/each}
```

**Step 4: Replace hardcoded address and hours**

Replace hardcoded address with `{contactData.address.full}`
Replace hardcoded hours with `{contactData.hours}`

**Step 5: Verify TypeScript compilation**

```bash
cd app
pnpm run check
```

Expected: 0 errors

**Step 6: Test in browser**

```bash
cd app
pnpm run dev
```

Navigate to `http://localhost:5674` and scroll to contacts section

Expected: Contact information displays correctly and matches Footer

**Step 7: Commit**

```bash
git add app/src/lib/components/Contacts.svelte
git commit -m "refactor: use shared contact data in Contacts"
```

---

## Task 5: Visual Verification Against Figma

**Files:**
- Reference: `figma/pages/desktop/about.html`
- Test: `app/src/routes/about/+page.svelte`

**Step 1: Open Figma export in browser**

```bash
open figma/pages/desktop/about.html
```

**Step 2: Open implementation in browser**

```bash
cd app
pnpm run dev
```

Navigate to `http://localhost:5674/about`

**Step 3: Side-by-side comparison checklist**

Verify each element:
- [ ] "О нас" heading: 36px (text-4xl), Zen Antique, slate-800
- [ ] Body text: 14px (text-sm), Inter, slate-800, line-height 20px
- [ ] Body text width: 1164px max-width
- [ ] CTA button: orange-500 background, Onest font, 16px
- [ ] CTA button spacing: 98px margin-top (231px from section top)
- [ ] "Контакты" heading: 72px (text-7xl), Zen Antique, 80px line-height
- [ ] Company name: 32px (text-3xl), neutral-300
- [ ] Address: 16px (text-base), semibold, slate-800
- [ ] Hours: 16px (text-base), semibold, slate-800
- [ ] Phone buttons: rounded-[50px], outline, slate-800
- [ ] 2-column layout: 572px left, 573px right, 27px gap
- [ ] Image dimensions: 573px × 333px
- [ ] Left margin: 118px (ml-[118px])
- [ ] Section spacing: 183px top, 80px between sections

**Step 4: Adjust if needed**

If any measurements are off, adjust the Tailwind classes in `+page.svelte`

**Step 5: Test responsive behavior (optional)**

Resize browser window to check layout behavior at different widths

**Step 6: Commit any adjustments**

```bash
git add app/src/routes/about/+page.svelte
git commit -m "fix: adjust spacing to match Figma exactly"
```

---

## Task 6: Verify Cross-Component Consistency

**Files:**
- Test: `app/src/routes/about/+page.svelte`
- Test: `app/src/lib/components/Footer.svelte`
- Test: `app/src/lib/components/Contacts.svelte`
- Test: `app/src/lib/components/Header.svelte`

**Step 1: Start dev server**

```bash
cd app
pnpm run dev
```

**Step 2: Check phone numbers match**

Navigate to:
1. `http://localhost:5674` (header top bar)
2. Scroll to contacts section on homepage
3. Scroll to footer
4. Navigate to `http://localhost:5674/about` (contact section)

Verify all show: "8 (985) 923 90 39" and "8 (495) 923 90 39"

**Step 3: Check address matches**

Verify all show: "Москва, Винницкая, дом 8, корпус 3"

**Step 4: Check hours match**

Verify all show: "С 11:00 до 20:00"

**Step 5: Check email matches**

Verify footer shows: "mail@mail.ru"

**Step 6: Document any inconsistencies**

If Header still has hardcoded values, note for future refactor

---

## Task 7: Final Type Check and Cleanup

**Files:**
- All modified files

**Step 1: Run full TypeScript check**

```bash
cd app
pnpm run check
```

Expected: 0 errors, 0 warnings

**Step 2: Check for console errors**

```bash
cd app
pnpm run dev
```

Open browser console (Cmd+Option+I on Mac)
Navigate to `http://localhost:5674/about`

Expected: No errors in console

**Step 3: Test all links work**

Click:
- [ ] "Перейти в каталог" → should go to `/catalog`
- [ ] "Оставить заявку на дизайн" → should go to `/contacts`
- [ ] Header navigation links
- [ ] Footer navigation links

**Step 4: Create final commit**

```bash
git add -A
git status
```

Review changes, ensure only intended files modified

```bash
git commit -m "feat: implement about page with shared contact data

- Add /about route with pixel-perfect Figma layout
- Create shared contacts.ts data module
- Refactor Footer and Contacts to use shared data
- Verify cross-component consistency"
```

---

## Success Criteria

- [x] Task 1: Shared contact data module created
- [x] Task 2: About page route created and renders
- [x] Task 3: Footer refactored to use shared data
- [x] Task 4: Contacts refactored to use shared data
- [x] Task 5: Visual verification passes (matches Figma)
- [x] Task 6: Contact data consistent across all components
- [x] Task 7: TypeScript check passes with 0 errors

## Verification Commands

```bash
# Type check
cd app && pnpm run check

# Dev server
cd app && pnpm run dev

# View About page
open http://localhost:5674/about

# View Figma export
open figma/pages/desktop/about.html
```

## Rollback Plan

If issues arise, rollback commits in reverse order:

```bash
git log --oneline  # Find commit hashes
git revert <commit-hash>
```

Or reset to before changes:

```bash
git reset --hard HEAD~7  # Undo last 7 commits
```
