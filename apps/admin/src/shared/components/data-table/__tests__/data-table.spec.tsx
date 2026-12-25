import { fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'use-intl';
import { describe, expect, it, vi } from 'vitest';

import en from '@/shared/i18n/messages/en.json';

import { DataTable } from '../data-table';
import type { DataTableColumn, DataTableProps } from '../data-table.types';

interface SampleRow {
  id: string;
  term: string;
}

const columns: DataTableColumn<SampleRow>[] = [
  {
    id: 'term',
    header: 'Word',
    sortField: 'term',
    cell: (item) => item.term,
  },
];

function renderTable(
  overrides: Partial<DataTableProps<SampleRow, { search: string }>> = {},
) {
  const props: DataTableProps<SampleRow, { search: string }> = {
    items: [
      { id: '1', term: 'apple' },
      { id: '2', term: 'banana' },
    ],
    getRowId: (item) => item.id,
    columns,
    renderMobileRow: (item) => <span>{item.term}</span>,
    total: 50,
    page: 1,
    limit: 20,
    search: '',
    filter: { search: '' },
    filterKey: '',
    isLoading: false,
    onSearchChange: vi.fn(),
    onSortChange: vi.fn(),
    onPageChange: vi.fn(),
    onLimitChange: vi.fn(),
    onClearFilters: vi.fn(),
    ...overrides,
  };

  return {
    props,
    ...render(
      <IntlProvider locale="en" messages={en}>
        <DataTable {...props} />
      </IntlProvider>,
    ),
  };
}

describe('DataTable', () => {
  it('should render distinct loading, empty, no-results, and error states', () => {
    const { rerender } = renderTable({ isLoading: true, items: [], total: 0 });
    expect(document.querySelector('[aria-busy="true"]')).toBeInTheDocument();

    rerender(
      <IntlProvider locale="en" messages={en}>
        <DataTable
          items={[]}
          getRowId={(item: SampleRow) => item.id}
          columns={columns}
          renderMobileRow={(item) => <span>{item.term}</span>}
          total={0}
          page={1}
          limit={20}
          search=""
          filter={{ search: '' }}
          filterKey=""
          isLoading={false}
          onSearchChange={vi.fn()}
          onPageChange={vi.fn()}
          onLimitChange={vi.fn()}
        />
      </IntlProvider>,
    );
    expect(screen.getByText(en.Table.emptyTitle)).toBeInTheDocument();

    rerender(
      <IntlProvider locale="en" messages={en}>
        <DataTable
          items={[]}
          getRowId={(item: SampleRow) => item.id}
          columns={columns}
          renderMobileRow={(item) => <span>{item.term}</span>}
          total={0}
          page={1}
          limit={20}
          search="zzz"
          filter={{ search: 'zzz' }}
          filterKey="zzz"
          activeFilterCount={1}
          isLoading={false}
          onSearchChange={vi.fn()}
          onPageChange={vi.fn()}
          onLimitChange={vi.fn()}
          onClearFilters={vi.fn()}
        />
      </IntlProvider>,
    );
    expect(screen.getByText(en.Table.noResultsTitle)).toBeInTheDocument();

    const onRetry = vi.fn();
    rerender(
      <IntlProvider locale="en" messages={en}>
        <DataTable
          items={[]}
          getRowId={(item: SampleRow) => item.id}
          columns={columns}
          renderMobileRow={(item) => <span>{item.term}</span>}
          total={0}
          page={1}
          limit={20}
          search=""
          filter={{ search: '' }}
          filterKey=""
          isLoading={false}
          error={new Error('boom')}
          onRetry={onRetry}
          onSearchChange={vi.fn()}
          onPageChange={vi.fn()}
          onLimitChange={vi.fn()}
        />
      </IntlProvider>,
    );
    expect(screen.getByText(en.Table.errorTitle)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: en.Error.tryAgain }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('should expose aria-sort and toggle sort field on header click', () => {
    const onSortChange = vi.fn();
    renderTable({ sort: 'term', onSortChange });

    const header = screen.getByRole('columnheader', { name: 'Word' });
    expect(header).toHaveAttribute('aria-sort', 'ascending');

    fireEvent.click(screen.getByRole('button', { name: 'Word' }));
    expect(onSortChange).toHaveBeenCalledWith('-term');
  });

  it('should show bulk bar on selection and hide delete when selecting all matching', () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    renderTable({
      bulkActions: [
        { id: 'edit', label: 'Change level', onAction: onEdit },
        { id: 'delete', label: 'Delete', isDelete: true, onAction: onDelete },
      ],
    });

    fireEvent.click(screen.getByLabelText(en.Table.selectAllOnPage));
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Select all 50 matching' }),
    );
    expect(
      screen.queryByRole('button', { name: 'Delete' }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Change level' }));
    expect(onEdit).toHaveBeenCalledWith({
      filter: { search: '' },
      expectedTotal: 50,
    });
  });
});
