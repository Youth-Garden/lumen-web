import { describe, expect, it } from 'vitest';
import { getFolderCoverUrl } from '../folder-cover.utils';

const PREFIX = 'data:image/svg+xml,';
const folderIds = Array.from(
  { length: 60 },
  (_, index) => `0b6f2c1e-0000-4000-8000-${String(index).padStart(12, '0')}`,
);

describe('getFolderCoverUrl', () => {
  it('should return the same cover when given the same folder', () => {
    expect(getFolderCoverUrl(folderIds[0])).toBe(
      getFolderCoverUrl(folderIds[0]),
    );
  });

  it('should embed a valid image without the folder id or external links', () => {
    for (const folderId of folderIds) {
      const url = getFolderCoverUrl(folderId);
      expect(url.startsWith(PREFIX)).toBe(true);

      const svg = decodeURIComponent(url.slice(PREFIX.length));
      const document = new DOMParser().parseFromString(svg, 'image/svg+xml');
      expect(document.querySelector('parsererror')).toBeNull();
      expect(svg).not.toContain(folderId);
      expect(svg).not.toMatch(/href|url\(|undefined|NaN/);
    }
  });

  it('should vary covers when folder ids are similar', () => {
    expect(new Set(folderIds.map(getFolderCoverUrl)).size).toBeGreaterThan(40);
  });
});
