<script lang="ts">
	interface Props {
		lng: number;
		lat: number;
		zoom?: number;
		title: string;
		class?: string;
	}
	let { lng, lat, zoom = 16, title, class: className = '' }: Props = $props();

	const src = $derived(
		`https://yandex.ru/map-widget/v1/?ll=${encodeURIComponent(`${lng},${lat}`)}&z=${zoom}&pt=${encodeURIComponent(`${lng},${lat},pm2rdm`)}`
	);
</script>

<iframe
	class="absolute inset-0 h-full w-full border-0 {className}"
	{src}
	{title}
	loading="lazy"
	referrerpolicy="no-referrer-when-downgrade"
	allowfullscreen
></iframe>
