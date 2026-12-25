import { fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'use-intl';
import { describe, expect, it, vi } from 'vitest';

import en from '@/shared/i18n/messages/en.json';

import { ConfirmActionDialog } from '../confirm-action-dialog';
import { VersionConflictDialog } from '../version-conflict-dialog';

describe('Admin shared dialogs', () => {
  it('should require matching text (case/trim insensitive) in ConfirmActionDialog', () => {
    const onConfirm = vi.fn();
    render(
      <IntlProvider locale="en" messages={en}>
        <ConfirmActionDialog
          open
          onOpenChange={vi.fn()}
          title="Delete word?"
          description="12 learners study this word."
          confirmLabel="Delete word"
          requiredText="apple"
          onConfirm={onConfirm}
        />
      </IntlProvider>,
    );

    const confirmBtn = screen.getByRole('button', { name: 'Delete word' });
    expect(confirmBtn).toBeDisabled();

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '  APPLE  ' },
    });
    expect(confirmBtn).toBeEnabled();

    fireEvent.click(confirmBtn);
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('should disable confirmation while impact is loading or failed', () => {
    const { rerender } = render(
      <IntlProvider locale="en" messages={en}>
        <ConfirmActionDialog
          open
          onOpenChange={vi.fn()}
          title="Delete word?"
          confirmLabel="Delete word"
          isImpactLoading
          onConfirm={vi.fn()}
        />
      </IntlProvider>,
    );
    expect(screen.getByRole('button', { name: 'Delete word' })).toBeDisabled();

    rerender(
      <IntlProvider locale="en" messages={en}>
        <ConfirmActionDialog
          open
          onOpenChange={vi.fn()}
          title="Delete word?"
          confirmLabel="Delete word"
          impactError
          onConfirm={vi.fn()}
        />
      </IntlProvider>,
    );
    expect(screen.getByText(en.Dialogs.impactLoadError)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete word' })).toBeDisabled();
  });

  it('should ask a second confirmation before discarding edits in VersionConflictDialog', () => {
    const onLoadLatest = vi.fn();
    const onCopyText = vi.fn();
    render(
      <IntlProvider locale="en" messages={en}>
        <VersionConflictDialog
          open
          onOpenChange={vi.fn()}
          onLoadLatest={onLoadLatest}
          onCopyText={onCopyText}
        />
      </IntlProvider>,
    );

    fireEvent.click(
      screen.getByRole('button', { name: en.Dialogs.copyMyText }),
    );
    expect(onCopyText).toHaveBeenCalledOnce();

    fireEvent.click(
      screen.getByRole('button', { name: en.Dialogs.loadLatest }),
    );
    expect(onLoadLatest).not.toHaveBeenCalled();
    expect(
      screen.getByText(en.Dialogs.conflictConfirmWarning),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: en.Dialogs.confirmLoadLatest }),
    );
    expect(onLoadLatest).toHaveBeenCalledOnce();
  });
});
