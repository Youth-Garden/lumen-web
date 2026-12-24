export type Rgb = [number, number, number];

export const parseHex = (hex: string): Rgb => {
  const value = Number.parseInt(hex.replace('#', ''), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

/** Reads the hex tokens declared in the first block of a theme. */
export const readThemeTokens = (css: string, theme: 'light' | 'dark') => {
  const start = css.indexOf(`[data-theme='${theme}'] {`);
  const block = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map(
      ([, name, value]) => [name, parseHex(value)],
    ),
  );
};

const toLinear = (channel: number) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

const toChannel = (linear: number) => {
  const value =
    linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.min(255, Math.max(0, value * 255));
};

/**
 * CSS `color-mix(in oklch, color, #000 ratio)`. Black only scales lightness and
 * chroma, so every cone response shrinks by the same factor before cubing.
 */
export const mixWithBlack = (color: Rgb, ratio: number): Rgb =>
  color.map((channel) =>
    toChannel(toLinear(channel) * (1 - ratio) ** 3),
  ) as Rgb;

/** CSS `filter: brightness(amount)`. */
export const brightness = (color: Rgb, amount: number): Rgb =>
  color.map((channel) => Math.min(255, channel * amount)) as Rgb;

/** `front` at `alpha` opacity painted over `back`. */
export const overlay = (front: Rgb, back: Rgb, alpha: number): Rgb =>
  front.map(
    (channel, index) => channel * alpha + (back[index] ?? 0) * (1 - alpha),
  ) as Rgb;

const luminance = (color: Rgb) => {
  const [red, green, blue] = color.map(toLinear);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

export const contrastRatio = (first: Rgb, second: Rgb) => {
  const [light, dark] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
};
