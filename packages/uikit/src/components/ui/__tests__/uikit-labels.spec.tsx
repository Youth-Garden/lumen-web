import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Dialog, DialogClose, DialogContent, DialogFooter } from '../dialog';
import { Sheet, SheetClose, SheetContent } from '../sheet';
import { UikitLabelsProvider } from '../uikit-labels';

describe('UikitLabelsProvider and close buttons', () => {
  it('should not render hardcoded Close text in dialog or sheet', () => {
    render(
      <>
        <Dialog open>
          <DialogContent>
            <DialogClose />
            <DialogFooter showCloseButton />
          </DialogContent>
        </Dialog>
        <Sheet open>
          <SheetContent>
            <SheetClose />
          </SheetContent>
        </Sheet>
      </>,
    );

    expect(screen.queryByText('Close')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });

  it('should use the localized close label from UikitLabelsProvider', () => {
    render(
      <UikitLabelsProvider labels={{ close: 'Đóng' }}>
        <Dialog open>
          <DialogContent>
            <DialogFooter showCloseButton />
          </DialogContent>
        </Dialog>
        <Sheet open>
          <SheetContent />
        </Sheet>
      </UikitLabelsProvider>,
    );

    const closeButtons = screen.getAllByRole('button', { name: 'Đóng' });
    expect(closeButtons).toHaveLength(3);
  });

  it('should allow overriding closeLabel per component', () => {
    render(
      <UikitLabelsProvider labels={{ close: 'Đóng' }}>
        <Dialog open>
          <DialogContent closeLabel="Dismiss modal" />
        </Dialog>
      </UikitLabelsProvider>,
    );

    expect(screen.getByRole('button', { name: 'Dismiss modal' })).toBeDefined();
  });
});
