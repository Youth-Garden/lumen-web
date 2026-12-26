import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDebounce } from '../use-debounce';

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 500));
    expect(result.current).toBe('hello');
  });

  it('should debounce value change until timer expires', () => {
    let value = 'initial';
    const { result, rerender } = renderHook(() => useDebounce(value, 300));

    expect(result.current).toBe('initial');

    value = 'changed';
    rerender();

    expect(result.current).toBe('initial');

    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(result.current).toBe('initial');

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe('changed');
  });

  it('should follow a value that changes after the first delay', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: '' } },
    );
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    for (const value of ['a', 'ap', 'app']) {
      rerender({ value });
      act(() => {
        vi.advanceTimersByTime(299);
      });
      expect(result.current).toBe('');
    }
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe('app');
  });
});
