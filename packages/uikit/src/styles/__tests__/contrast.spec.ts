import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  brightness,
  contrastRatio,
  mixWithBlack,
  overlay,
  parseHex,
  readThemeTokens,
} from './contrast';

const TEXT_CONTRAST = 4.5;
const UI_CONTRAST = 3;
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

  const surfaces = {
    card: tokens.card,
    background: tokens.background,
    popover: tokens.popover,
    muted: tokens.muted,
    'muted 50%': overlay(tokens.muted, tokens.card, 0.5),
  };

  it.each(Object.entries(surfaces))(
    'should keep primary text readable on %s',
    (_name, surface) => {
      expect(
        contrastRatio(tokens['primary-strong'], surface),
      ).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    },
  );

  it.each([0.1, 0.2])(
    'should keep primary text readable on a %s tint',
    (alpha) => {
      const { muted: _muted, ...tinted } = surfaces;
      for (const surface of Object.values(tinted)) {
        expect(
          contrastRatio(
            tokens['primary-strong'],
            overlay(tokens.primary, surface, alpha),
          ),
        ).toBeGreaterThanOrEqual(TEXT_CONTRAST);
      }
    },
  );

  describe.each(['success', 'warning', 'destructive', 'info'])('%s', (name) => {
    const color = tokens[name];

    it('should keep text readable on the solid color', () => {
      expect(
        contrastRatio(tokens[`${name}-foreground`], color),
      ).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    });

    it('should stay readable as text on every surface', () => {
      for (const surface of Object.values(surfaces)) {
        expect(contrastRatio(color, surface)).toBeGreaterThanOrEqual(
          TEXT_CONTRAST,
        );
      }
    });

    it.each([0.1, 0.15, 0.2])(
      'should stay readable on its %s tint',
      (alpha) => {
        const { muted: _muted, ...tinted } = surfaces;
        for (const surface of Object.values(tinted)) {
          expect(
            contrastRatio(color, overlay(color, surface, alpha)),
          ).toBeGreaterThanOrEqual(TEXT_CONTRAST);
        }
      },
    );
  });

  const controlSurfaces = {
    card: tokens.card,
    background: tokens.background,
    popover: tokens.popover,
  };

  it.each(Object.entries(controlSurfaces))(
    'should keep focus ring visible on %s',
    (_name, surface) => {
      expect(contrastRatio(tokens.ring, surface)).toBeGreaterThanOrEqual(
        UI_CONTRAST,
      );
    },
  );

  it.each(Object.entries(controlSurfaces))(
    'should keep input border and off-switch visible on %s',
    (_name, surface) => {
      expect(contrastRatio(tokens.input, surface)).toBeGreaterThanOrEqual(
        UI_CONTRAST,
      );
    },
  );

  it.each(Object.entries(controlSurfaces))(
    'should keep muted and placeholder text readable on %s',
    (_name, surface) => {
      expect(
        contrastRatio(tokens['muted-foreground'], surface),
      ).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    },
  );

  it('should keep active switch knob visible', () => {
    expect(
      contrastRatio(tokens.background, tokens['primary-strong']),
    ).toBeGreaterThanOrEqual(UI_CONTRAST);
  });
});
