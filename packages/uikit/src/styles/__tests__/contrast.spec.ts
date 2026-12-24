import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  brightness,
  contrastRatio,
  mixWithBlack,
  parseHex,
  readThemeTokens,
} from './contrast';

const TEXT_CONTRAST = 4.5;
const css = readFileSync(join(import.meta.dirname, '../globals.css'), 'utf8');

describe('contrastRatio', () => {
  it('should match the WCAG reference values', () => {
    expect(contrastRatio(parseHex('#ffffff'), parseHex('#000000'))).toBe(21);
    expect(contrastRatio(parseHex('#ffffff'), parseHex('#66abff'))).toBeCloseTo(
      2.38,
      1,
    );
  });
});

describe.each(['light', 'dark'] as const)('%s theme', (theme) => {
  const tokens = readThemeTokens(css, theme);
  const text = tokens['primary-foreground'];
  const top = tokens.primary;
  const bottom = mixWithBlack(top, 0.07);

  it('should keep the brand primary color', () => {
    expect(top).toEqual(parseHex('#66abff'));
  });

  it.each([
    ['top edge', text, top],
    ['bottom edge', text, bottom],
    ['pressed', brightness(text, 0.95), brightness(bottom, 0.95)],
  ])('should keep primary button text readable: %s', (_name, front, back) => {
    expect(contrastRatio(front, back)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });
});
