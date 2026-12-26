import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BreadcrumbProvider, useBreadcrumb } from '../breadcrumb-provider';

describe('BreadcrumbProvider', () => {
  it('should keep its callbacks stable so effects do not loop', () => {
    const { result } = renderHook(() => useBreadcrumb(), {
      wrapper: BreadcrumbProvider,
    });
    const { setBreadcrumbs, clearBreadcrumbs } = result.current;

    act(() => setBreadcrumbs([{ label: 'Folder' }]));

    expect(result.current.breadcrumbs).toEqual([{ label: 'Folder' }]);
    expect(result.current.setBreadcrumbs).toBe(setBreadcrumbs);
    expect(result.current.clearBreadcrumbs).toBe(clearBreadcrumbs);
  });
});
