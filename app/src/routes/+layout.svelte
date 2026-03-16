<script lang="ts">
	import '../app.css';

	// Font preload URLs — Vite resolves at build time for correct hashed paths
	import onestFont from '@fontsource/onest/files/onest-cyrillic-400-normal.woff2?url';
	import interFont from '@fontsource/inter/files/inter-cyrillic-400-normal.woff2?url';
	import zenAntiqueFont from '@fontsource/zen-antique/files/zen-antique-2-400-normal.woff2?url';
</script>

<svelte:head>
	<link rel="preload" href={onestFont} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={interFont} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={zenAntiqueFont} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<slot />
