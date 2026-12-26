import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Checkbox } from '../checkbox';

describe('Checkbox', () => {
  it('should expose the mixed state when it is indeterminate', () => {
    render(<Checkbox indeterminate aria-label="Select page" />);

    const checkbox = screen.getByRole('checkbox', { name: 'Select page' });
    expect(checkbox.getAttribute('aria-checked')).toBe('mixed');
    expect(checkbox.querySelector('svg')).not.toBeNull();
  });

  it('should stay a plain checkbox when it is not indeterminate', () => {
    render(<Checkbox defaultChecked aria-label="Select page" />);

    expect(screen.getByRole('checkbox').getAttribute('aria-checked')).toBe(
      'true',
    );
  });
});
