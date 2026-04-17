<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import Hero from '$lib/components/Hero.svelte';
	import AboutUs from '$lib/components/AboutUs.svelte';
	import Catalog from '$lib/components/Catalog.svelte';
	import Novinki from '$lib/components/Novinki.svelte';
	import Decor from '$lib/components/Decor.svelte';
	import Portfolio from '$lib/components/Portfolio.svelte';
	import Contacts from '$lib/components/Contacts.svelte';
	import Blog from '$lib/components/Blog.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let { data }: { data: PageData } = $props();
</script>

<Header />
<Hero />
<AboutUs />
<Catalog categories={data.catalogCategories} />
<Novinki />
<Decor />
<Portfolio />
<Contacts />
<Blog />
<Footer />
