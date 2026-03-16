<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import ProductTabs from './ProductTabs.svelte';

	const { Story } = defineMeta({
		component: ProductTabs,
		title: 'Components/ProductTabs',
		tags: ['visual-test']
	});
</script>

<Story
	name="Default"
	args={{
		description:
			'Современный деревянный стул в скандинавском стиле. Изготовлен из массива дуба, что обеспечивает долговечность и экологичность. Эргономичная форма сиденья и спинки обеспечивает комфорт при длительном использовании. Подходит для столовой, кухни или домашнего офиса.',
		specs: {
			'Ширина': '800 мм',
			'Глубина': '600 мм',
			'Высота': '750 мм',
			'Материал': 'Массив дуба'
		},
		colors: [
			{ name: 'Американский орех', value: '#654321' },
			{ name: 'Белый', value: '#ffffff' },
			{ name: 'Нубук', value: '#c8a882' },
			{ name: 'Латунь', value: '#d4af37' }
		],
		brand: 'IKEA',
		article: 'арт.101',
		tags: ['Новинка', 'Экологичный']
	}}
/>

<Story
	name="WithoutColors"
	args={{
		description: 'Простой продукт без вариантов цвета.',
		specs: {
			'Ширина': '2400 мм',
			'Глубина': '1100 мм',
			'Высота': '750 мм'
		},
		brand: 'Belledar',
		article: 'арт.999'
	}}
/>
