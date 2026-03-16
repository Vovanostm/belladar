import type { Meta, StoryObj } from '@storybook/svelte';
import AboutUs from './AboutUs.svelte';

const meta = {
	title: 'Organisms/AboutUs',
	component: AboutUs,
	tags: ['autodocs', 'visual-test'],
	parameters: {
		layout: 'fullscreen',
		viewport: {
			viewports: {
				desktop1440: {
					name: 'Desktop 1440px',
					styles: {
						width: '1440px',
						height: '900px'
					}
				}
			},
			defaultViewport: 'desktop1440'
		},
		backgrounds: {
			default: 'white',
			values: [
				{ name: 'white', value: '#ffffff' }
			]
		}
	}
} satisfies Meta<AboutUs>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default state - pixel-perfect match to Figma
 * Used for visual regression testing
 */
export const Default: Story = {
	parameters: {
		design: {
			type: 'figma',
			url: 'https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1:691'
		}
	}
};

/**
 * Isolated component for visual testing
 * Clean render without external dependencies
 */
export const VisualTest: Story = {
	name: 'Visual Test',
	parameters: {
		chromatic: { disableSnapshot: false }
	}
};
