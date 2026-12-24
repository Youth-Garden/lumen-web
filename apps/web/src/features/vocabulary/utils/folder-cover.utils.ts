const COVER_COLORS = [
  '#2054a8',
  '#17695f',
  '#4a4aa8',
  '#8a3a6b',
  '#8f5410',
  '#3d5573',
] as const;

const COVER_SHAPES = [
  '<circle cx="230" cy="80" r="88"/><circle cx="270" cy="50" r="52"/><circle cx="190" cy="120" r="30"/>',
  '<path d="M140 0h70l-90 180H50z"/><path d="M230 0h40l-90 180h-40z"/><path d="M290 0h30v80l-50 100h-70z"/>',
  '<path d="M150 180L230 40l80 140z"/><path d="M220 180l60-105 60 105z"/><path d="M90 180l55-90 55 90z"/>',
  '<path d="M-40 60q100-60 200 0t200 0v120H-40z"/><path d="M-40 90q100-60 200 0t200 0v90H-40z"/><path d="M-40 120q100-60 200 0t200 0v60H-40z"/>',
  '<rect x="170" y="20" width="80" height="80" rx="16"/><rect x="230" y="70" width="70" height="70" rx="16"/><rect x="150" y="90" width="50" height="50" rx="12"/>',
] as const;

const MAX_SHIFT = 24;

function hashText(text: string): number {
  let hash = 0x811c9dc5;
  for (const character of text) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 0x01000193);
  }
  return hash >>> 0;
}

export function getFolderCoverUrl(folderId: string): string {
  const pick = (part: string, count: number) =>
    hashText(`${part}:${folderId}`) % count;

  const color = COVER_COLORS[pick('color', COVER_COLORS.length)];
  const shapes = COVER_SHAPES[pick('shape', COVER_SHAPES.length)];
  const shift = pick('shift', MAX_SHIFT) - MAX_SHIFT / 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" preserveAspectRatio="xMaxYMid slice"><rect width="320" height="180" fill="${color}"/><g fill="#fff" fill-opacity=".16" transform="translate(${shift})">${shapes}</g></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
