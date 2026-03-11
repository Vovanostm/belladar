<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Hero from '$lib/components/Hero.svelte';
	import AboutUs from '$lib/components/AboutUs.svelte';
	import Catalog from '$lib/components/Catalog.svelte';
	import Portfolio from '$lib/components/Portfolio.svelte';
	import Contacts from '$lib/components/Contacts.svelte';
	import ContactForm from '$lib/components/ContactForm.svelte';
	import Footer from '$lib/components/Footer.svelte';
</script>

<div class="min-h-screen bg-white">
	<Header />
	<main>
		<Hero />
		<AboutUs />
		<Catalog />
		<Portfolio />
		<Contacts />
		<ContactForm />
	</main>
	<Footer />
</div>
