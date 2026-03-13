<script lang="ts">
	/**
	 * FooterColumn — compound footer navigation block.
	 * Figma nodes: 1:823 (Контакты), 1:829 (Меню), 1:838 (Категории).
	 * Vertical stack: title + link list. Uses design tokens.
	 *
	 * Self-Audit:
	 * [1] Title: Inter 12px (font-secondary text-sm), white-muted-50 ✓
	 * [2] Links: Onest 12px (font-sans text-sm), white ✓
	 * [3] Gap title→links: 16px ✓
	 * [4] Gap between links: 12px ✓
	 * [5] Hover: accent ✓
	 * [6] focus-visible: outline + offset ✓
	 * [7] Touch targets: min-h-[44px] + py-3 ✓
	 * [8] Semantic nav ✓
	 * [9] aria-label ✓
	 * [10] Design tokens ✓
	 * [11] Typed props ✓
	 */
	interface Props {
		/** Column title (e.g. "Контакты", "Меню", "Категории") */
		title: string;
		/** Link items */
		links: Array<{ label: string; href: string }>;
		/** Additional CSS classes */
		class?: string;
	}

	let { title, links, class: className = '' }: Props = $props();
</script>

<nav
	class="flex flex-col gap-4 font-normal tracking-sm leading-relaxed {className}"
	aria-label={title}
	data-testid="footer-column"
>
	<h2 class="font-secondary text-sm text-text-muted-on-dark">{title}</h2>
	<ul class="flex flex-col gap-3 list-none m-0 p-0">
		{#each links as { label, href } (href)}
			<li>
				<a
					{href}
					class="font-sans text-sm text-on-dark hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-colors duration-normal ease-default min-h-[44px] flex items-center py-3"
				>
					{label}
				</a>
			</li>
		{/each}
	</ul>
</nav>
