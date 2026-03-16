/**
 * Organism story template — copy to ComponentName.stories.ts
 * Organisms: Header, Footer, Hero, Catalog, ContactForm
 *
 * Usage:
 * 1. Copy this file to your component folder
 * 2. Replace "ComponentName" with your component name
 * 3. Update the import path
 * 4. Adjust args and argTypes for your props
 */
import type { Meta, StoryObj } from '@storybook/svelte';
// import ComponentName from './ComponentName.svelte';

// Placeholder — replace with your organism component
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PlaceholderComponent = {} as any;

const meta = {
  title: 'Design System/Organisms/ComponentName',
  component: PlaceholderComponent,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen'
  },
  argTypes: {
    // Add controls for component props
  }
} satisfies Meta<typeof PlaceholderComponent>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    // Component props
  }
};

export const WithData: Story = {
  args: {
    // Props with sample data
  }
};
