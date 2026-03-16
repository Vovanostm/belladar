<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import PortfolioCard from './PortfolioCard.svelte';

	const { Story } = defineMeta({
		title: 'Molecules/PortfolioCard',
		component: PortfolioCard,
		tags: ['visual-test'],
		argTypes: {
			title: { control: 'text' },
			description: { control: 'text' },
			imageSrc: { control: 'text' },
			link: { control: 'text' }
		}
	});
</script>

<Story
	name="Default"
	args={{
		title: 'Интерьер загородного дома',
		description:
			'Наша мебель разработана специально для рабочих пространств. Стулья имеют возможностью штабелирования и в два раза легче обычных школьных. Так же они имеют эластичную спинку и пружинят по высоте.',
		imageSrc: '/images/portfolio-1.jpg'
	}}
/>
<Story
	name="WithLink"
	args={{
		title: 'Уютная спальня в стиле ардеко',
		description:
			'Наша серийная разработка. Проектирование началось с 2018 года. Было разработано более 5 версий модели: с разным наполнением электрики, отделкой и размерами.',
		imageSrc: '/images/portfolio-2.jpg',
		link: '/projects/bedroom-artdeco'
	}}
/>
