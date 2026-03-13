<script lang="ts">
	interface Props {
		image: string;
		date: string;
		title: string;
		href?: string;
		class?: string;
	}

	let { image, date, title, href, class: className = '' }: Props = $props();

	/** Parses DD.MM.YYYY to ISO date for <time datetime>. */
	function toIsoDate(dateStr: string): string {
		const [d, m, y] = dateStr.split('.');
		if (d && m && y) return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
		return dateStr;
	}
</script>

<article
	class="blog-card flex flex-col rounded-card overflow-hidden transition-shadow transition-colors {href
		? 'border border-transparent hover:shadow-md hover:border-divider cursor-pointer'
		: ''} {className}"
>
	{#if href}
		<a {href} class="flex flex-col flex-1 min-h-0 group">
			<div class="blog-card__image-wrap relative shrink-0 overflow-hidden">
				<img
					src={image}
					alt={title}
					width={453}
					height={234}
					loading="lazy"
					class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
				/>
			</div>
			<div class="flex flex-col gap-1 pt-4 shrink-0">
				<time
					datetime={toIsoDate(date)}
					class="font-secondary text-sm font-normal text-label-muted leading-none"
				>
					{date}
				</time>
				<h3
					class="blog-card__title font-secondary text-md font-normal text-primary-dark group-hover:text-accent transition-colors"
				>
					{title}
				</h3>
			</div>
		</a>
	{:else}
		<div class="flex flex-col flex-1 min-h-0">
			<div class="blog-card__image-wrap relative shrink-0 overflow-hidden">
				<img
					src={image}
					alt={title}
					width={453}
					height={234}
					loading="lazy"
					class="w-full h-full object-cover"
				/>
			</div>
			<div class="flex flex-col gap-1 pt-4 shrink-0">
				<time
					datetime={toIsoDate(date)}
					class="font-secondary text-sm font-normal text-label-muted leading-none"
				>
					{date}
				</time>
				<h3 class="blog-card__title font-secondary text-md font-normal text-primary-dark">
					{title}
				</h3>
			</div>
		</div>
	{/if}
</article>

<!--
  SELF-AUDIT CHECKLIST (BlogCard)
  [x] Semantic <article> root
  [x] Image: 453×234px, loading="lazy"
  [x] Card: 453×287px (exact Figma)
  [x] Gap 16px between image and content (pt-4)
  [x] Gap 4px between date and title (gap-1)
  [x] Date: Inter 12px regular, #8a8a8a
  [x] Title: Inter 16px regular, primary, line-height 1.4
  [x] <a> wrapper when href provided
  [x] Hover: shadow + border when link
  [x] <time datetime> for date semantics
  [x] Svelte 5 $props() pattern
  [x] Optional class prop
-->

<style>
	.blog-card {
		width: var(--dim-blog-card-w, 453px);
		max-width: 100%;
		height: var(--dim-blog-card-h, 287px);
	}
	.blog-card__image-wrap {
		width: var(--dim-blog-card-w, 453px);
		max-width: 100%;
		height: var(--dim-blog-card-image-h, 234px);
	}
	.blog-card__title {
		line-height: var(--line-height-body, 1.4);
	}
</style>
