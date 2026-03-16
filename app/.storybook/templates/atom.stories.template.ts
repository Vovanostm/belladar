/**
 * Atom story template — copy to ComponentName.stories.ts
 * Atoms: Button, Icon, Badge, Input, Label
 *
 * Usage:
 * 1. Copy this file to your component folder, rename to ComponentName.stories.ts
 * 2. Replace ComponentName with your component name in import and meta
 * 3. Adjust args and argTypes for your props
 *
 * See src/lib/components/atoms/Button.stories.ts for a working example.
 */
import type { Meta, StoryObj } from '@storybook/svelte';
// REPLACE: import ComponentName from './ComponentName.svelte';

// Placeholder for template — replace with your component import
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ComponentName = {} as any;

const meta = {
  title: 'Design System/Atoms/ComponentName',
  component: ComponentName,
  tags: ['autodocs'],
  argTypes: {
    // Add controls for component props
  }
} satisfies Meta<typeof ComponentName>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    // Component props
  }
};

export const Variant: Story = {
  args: {
    // Variant props
  }
};
