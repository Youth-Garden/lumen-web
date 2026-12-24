import type { Meta, StoryObj } from '@storybook/react';
import * as React from 'react';
import { Pagination } from '../components/ui/pagination';

const meta = {
  title: 'UI/Pagination',
  component: Pagination,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: {
    page: 1,
    totalPages: 143,
    onPageChange: () => undefined,
    labels: {
      navigation: 'Pagination',
      previous: 'Previous page',
      next: 'Next page',
      page: (page: number) => `Page ${page}`,
    },
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ManyPages: Story = {
  render: (args) => {
    const [page, setPage] = React.useState(args.page);
    return <Pagination {...args} page={page} onPageChange={setPage} />;
  },
};

export const SinglePage: Story = { args: { totalPages: 1 } };
