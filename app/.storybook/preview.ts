import type { Preview } from '@storybook/sveltekit';
import '../src/app.css';

const preview: Preview = {
	parameters: {
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i
			}
		},
		a11y: {
			test: 'todo'
		},
		viewport: {
			viewports: {
				mobile1: {
					name: 'Mobile (375px)',
					styles: { width: '375px', height: '667px' },
					type: 'mobile'
				},
				desktop1: {
					name: 'Desktop (1440px)',
					styles: { width: '1440px', height: '900px' },
					type: 'desktop'
				}
			},
			defaultViewport: 'desktop1'
		}
	}
};

export default preview;
