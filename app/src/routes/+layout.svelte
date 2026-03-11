<script lang="ts">
	import '../app.css';

	let { children } = $props();
</script>

<svelte:head>
	<title>BELLEDAR - Студия мебели, декора и дизайна</title>
	<meta name="description" content="BELLEDAR - студия мебели, декора и дизайна. Каталог мебели, дизайн интерьеров, портфолио проектов." />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600&display=swap" rel="stylesheet" />
</svelte:head>

{@render children()}
