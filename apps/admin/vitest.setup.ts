import '@testing-library/jest-dom/vitest';

// jsdom has no matchMedia, which next-themes reads.
window.matchMedia = (query) =>
  Object.assign(new EventTarget(), {
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
  });
