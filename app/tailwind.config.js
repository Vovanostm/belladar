/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				primary: {
					DEFAULT: '#1c1c1c',
					light: '#2d2d2d',
					dark: '#000000'
				},
				secondary: {
					DEFAULT: '#f5f5f5',
					light: '#ffffff',
					dark: '#e5e5e5'
				},
				accent: {
					DEFAULT: '#c78c55',
					light: '#e6c9a8',
					dark: '#b8845a'
				}
			},
			fontFamily: {
				sans: ['Onest', 'system-ui', 'sans-serif']
			}
		}
	},
	plugins: [require('@tailwindcss/typography')]
};
