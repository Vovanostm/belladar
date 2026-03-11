# Components — Reusable UI Library

<purpose>
Svelte 5 components for Belledar landing page. Each component is self-contained with TypeScript props and Tailwind styling. Follows Svelte 5 Runes patterns (`$state`, `$props`, `$derived`, `$effect`).

**Verified**: 8 main components + 5 icon components analyzed. All follow PascalCase naming, TypeScript usage, utility-first Tailwind.  
**Reference**: `Header.svelte`, `ContactForm.svelte`, `icons/Phone.svelte` — canonical patterns.
</purpose>

<local_patterns>
## Svelte 5 Runes Component Pattern

**Verified in ContactForm.svelte lines 1-14**:

```typescript
<script lang="ts">
	let formData = $state({
		serviceType: '',
		name: '',
		phone: '',
		email: '',
		message: ''
	});

	function handleSubmit(e: Event) {
		e.preventDefault();
		console.log('Form submitted:', formData);
	}
</script>

<form onsubmit={handleSubmit} class="space-y-6">
	<input
		type="text"
		bind:value={formData.name}
		placeholder="Name"
		class="w-full h-[59px] px-4 bg-white border border-gray-300 rounded-lg"
		required
	/>
</form>
```

**Why this pattern**: 
- `$state()` creates reactive object — changes auto-trigger UI updates (no `export let`, no stores)
- `bind:value` syncs input with state — two-way binding remains same as Svelte 4
- Event handler receives native `Event` type — type-safe with TypeScript strict mode

**Key differences from Svelte 4**:
- ❌ OLD: `export let name = '';` → ✅ NEW: `let { name } = $props();`
- ❌ OLD: `let doubled; $: doubled = count * 2;` → ✅ NEW: `let doubled = $derived(count * 2);`
- ❌ OLD: `onMount(() => {...})` → ✅ NEW: `$effect(() => {...})` (for side effects)

---

## Props with TypeScript Interface

**Verified in icons/Phone.svelte lines 1-7**:

```typescript
<script lang="ts">
	let { class: className = '' } = $props();
</script>

<svg class={className} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
	<path d="..." fill="currentColor"/>
</svg>
```

**Why this pattern**:
- `class: className` rename — `class` is reserved keyword in JavaScript, destructure as `className`
- Default value `= ''` — makes prop optional, no TypeScript errors if parent omits it
- `fill="currentColor"` — inherits text color from parent, enables `text-accent` utility to work

**Usage example**:
```svelte
<Phone class="w-4 h-4 text-[#b4b4b4]" />
<Phone class="w-6 h-6 text-accent hover:text-primary transition-colors" />
```

---

## Tailwind Utility-First Styling

**Verified across all components (Header.svelte lines 41-47, Hero.svelte lines 13-18)**:

```svelte
<!-- Search bar with arbitrary values -->
<div class="bg-[#f5f5f5] rounded-lg flex items-center gap-4 px-6 py-4 w-[423px]">
	<Search class="w-4 h-4 text-[#848484]" />
	<input
		type="text"
		placeholder="Поиск по каталогу"
		class="bg-transparent border-none outline-none text-[#848484] text-base tracking-[-0.34px] w-full"
	/>
</div>

<!-- Hero section with exact Figma dimensions -->
<section class="relative h-[736px] w-full overflow-hidden">
	<h1 class="text-white text-[315px] font-normal leading-none tracking-[-22px]">
		BELLEDAR
	</h1>
</section>
```

**Why this pattern**:
- **Arbitrary values** `[#f5f5f5]`, `[315px]`, `[-22px]` — match exact Figma design specs without extending Tailwind config
- **No CSS Modules** — eliminates separate `.module.css` files, keeps styles co-located with markup
- **Theme colors** `text-primary`, `bg-accent` — use for repeated colors, arbitrary for one-offs
- **Responsive** (future) — add breakpoints like `md:text-[40px]`, `lg:px-20`

**Common patterns**:
- Container: `max-w-[1440px] mx-auto px-5`
- Section padding: `py-20` (80px vertical)
- Grid layouts: `grid grid-cols-3 gap-5`, `grid grid-cols-5 gap-8`
- Hover transitions: `hover:text-accent transition-colors`, `hover:bg-white hover:text-[#1c1c1c] transition-all`

---

## Component Structure

**All components follow this template**:

```typescript
<script lang="ts">
	// 1. Imports (if needed)
	import Icon from './icons/Icon.svelte';

	// 2. Props (if component accepts them)
	interface Props {
		title: string;
		optional?: number;
	}
	let { title, optional = 42 }: Props = $props();

	// 3. Local state (if needed)
	let count = $state(0);

	// 4. Derived values (computed from state/props)
	let doubled = $derived(count * 2);

	// 5. Event handlers
	function handleClick() {
		count += 1;
	}

	// 6. Side effects (runs when dependencies change)
	$effect(() => {
		console.log('Count changed:', count);
	});
</script>

<!-- 7. Markup with Tailwind utilities -->
<section class="py-20 px-5 max-w-[1440px] mx-auto">
	<h2 class="text-[80px] font-normal tracking-[-1.6px]">{title}</h2>
	<button onclick={handleClick} class="px-6 py-4 bg-accent text-white rounded-lg">
		Clicked {count} times (doubled: {doubled})
	</button>
</section>

<!-- 8. Scoped styles (use sparingly, prefer Tailwind) -->
<style>
	/* Only for global overrides or non-utility needs */
	:global(body) {
		font-family: 'Onest', sans-serif;
	}
</style>
```

**Ordering matters**: Props → State → Derived → Handlers → Effects → Markup → Styles

---

## Icon Component Pattern

**All icons follow this structure** (verified in 5 icon components):

```typescript
<script lang="ts">
	let { class: className = '' } = $props();
</script>

<svg class={className} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
	<path d="M..." fill="currentColor"/>
</svg>
```

**Key conventions**:
1. **Always accept `class` prop** — enables parent to control size, color
2. **Use `currentColor`** — inherits text color: `<Icon class="text-accent" />`
3. **Standard viewBox** — `0 0 16 16` for 16px icons, adjust if larger
4. **No hardcoded colors** — use `currentColor`, never `fill="#c78c55"`
5. **PascalCase filename** — `Phone.svelte`, not `phone.svelte` or `PhoneIcon.svelte`

**Creating new icon**:
1. Export SVG from Figma
2. Remove `width`, `height` attributes (keep `viewBox`)
3. Replace color with `currentColor`
4. Wrap in component with `class` prop
5. Place in `icons/` directory

---

## Form Handling

**Verified in ContactForm.svelte lines 1-89**:

```typescript
<script lang="ts">
	let formData = $state({
		serviceType: '',
		name: '',
		phone: '',
		email: '',
		message: ''
	});

	function handleSubmit(e: Event) {
		e.preventDefault();
		// TODO: Send to backend API
		console.log('Form submitted:', formData);
	}
</script>

<form onsubmit={handleSubmit} class="space-y-6">
	<select
		bind:value={formData.serviceType}
		class="w-full h-[59px] px-4 bg-white border border-gray-300 rounded-lg"
		required
	>
		<option value="" disabled>Тип услуги</option>
		<option value="design">Дизайн интерьера</option>
	</select>

	<input
		type="email"
		bind:value={formData.email}
		placeholder="E-mail"
		class="w-full h-[59px] px-4 bg-white border border-gray-300 rounded-lg"
		required
	/>

	<button
		type="submit"
		class="px-8 py-4 bg-accent text-white rounded-lg hover:bg-[#b8845a] transition-colors"
	>
		Send
	</button>
</form>
```

**Why this pattern**:
- **Object state** — easier to manage multiple fields than separate `$state()` per field
- **`bind:value`** — two-way binding, updates state on input change
- **Native validation** — `required` attribute, HTML5 email validation
- **Submit handler** — `e.preventDefault()` blocks default form submission, enables custom logic

**Future enhancements**:
- Client-side validation: Zod schema, error messages
- Backend integration: `POST /api/contact` with fetch
- Loading states: `let isSubmitting = $state(false)`
- Success feedback: Toast notification after submission
</local_patterns>

<operations>
## Create new component

**Steps**:
1. Create PascalCase file: `NewComponent.svelte`
2. Add TypeScript script block: `<script lang="ts">`
3. Define props (if needed): `let { prop } = $props();`
4. Add state (if needed): `let value = $state(initial);`
5. Write markup with Tailwind utilities
6. Import in parent: `import NewComponent from '$lib/components/NewComponent.svelte';`
7. Type-check: Run `pnpm run check` from `app/` directory

**Template**:
```svelte
<script lang="ts">
	interface Props {
		title: string;
	}
	let { title }: Props = $props();
</script>

<div class="py-20 px-5">
	<h2 class="text-[50px] font-normal tracking-[-1.5px]">{title}</h2>
</div>
```

---

## Add icon

**Steps**:
1. Export SVG from Figma (or find online)
2. Create `icons/IconName.svelte`
3. Copy icon pattern (see above)
4. Replace path `d` attribute with SVG data
5. Import: `import IconName from './icons/IconName.svelte';`
6. Use: `<IconName class="w-6 h-6 text-accent" />`

---

## Modify existing component

**Steps**:
1. Read component file to understand structure
2. Locate section to modify (search by class name or text content)
3. Edit Tailwind utilities or add new props
4. If adding state, use `$state()` pattern
5. Type-check: `pnpm run check`
6. Test in browser: `pnpm run dev`, open http://localhost:5173

**Common modifications**:
- Change color: `text-primary` → `text-accent`
- Adjust spacing: `py-20` → `py-32` (increase padding)
- Add hover effect: `hover:scale-105 transition-transform`
- Make responsive: `text-[80px] md:text-[50px]` (smaller on mobile)

---

## Debug TypeScript errors

**Common issues**:
1. **Missing props type**: Add `interface Props` + `$props()`
2. **Event type**: `(e: Event)` → `(e: SubmitEvent)` for forms, `(e: MouseEvent)` for clicks
3. **Untyped state**: `let items = $state<Item[]>([])` — add generic type
4. **Import errors**: Check path alias `$lib` resolves correctly

**Fix workflow**:
1. Run `pnpm run check` to see all errors
2. Read error message for file and line number
3. Open file, fix type annotation
4. Re-run `pnpm run check` until clean
</operations>

<testing>
**Current status**: No tests yet — TDD not implemented

**Future test approach** (when implemented):
- **Unit tests**: Vitest + Svelte Testing Library
- **Component tests**: Render with props, assert DOM output
- **Integration tests**: User interactions (fill form, click button)
- **E2E tests**: Playwright (full page flows)

**Test example** (future):
```typescript
import { render, screen } from '@testing-library/svelte';
import Header from './Header.svelte';

test('renders logo', () => {
	render(Header);
	expect(screen.getByText('BELLEDAR')).toBeInTheDocument();
});
```

**Testing Svelte 5 Runes**:
- Test state changes: Use `fireEvent` to trigger interactions
- Test derived values: Assert computed output matches expected
- Test effects: Mock `console.log` or side effect APIs

**Note**: Run tests from `app/` directory with `pnpm run test` (command not yet configured)
</testing>

<parent_reference>
See [root AGENTS.md](../../AGENTS.md) for project overview, workflows, design system, and Figma integration.
</parent_reference>
