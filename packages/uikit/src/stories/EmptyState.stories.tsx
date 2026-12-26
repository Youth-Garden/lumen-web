import type { Meta, StoryObj } from '@storybook/react';
import * as React from 'react';
import { Button } from '../components/ui/button';
import { EmptyState } from '../components/ui/empty-state';

const meta = {
  title: 'UI/EmptyState',
  component: EmptyState,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithAction: Story = {
  args: {
    icon: 'book',
    title: 'The word bank is empty',
    description: 'Add the first word or import a file.',
    action: <Button size="compact">Add word</Button>,
  },
};

export const TextOnly: Story = { args: { title: 'No matching words' } };
