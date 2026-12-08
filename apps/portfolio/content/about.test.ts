import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { formatFileSize } from '@portfolio-utils/formatFileSize';
import { describe, expect, it } from 'vitest';

import { about } from './about';

const downloads = about.materials.items.filter((item) => item.isDownload);

describe('about', () => {
  it('has the two downloads', () => {
    expect(downloads.map((item) => item.href)).toEqual([
      '/daniel-yuschick--design-systems--cv.pdf',
      '/daniel-yuschick--design-systems--deck.pdf',
    ]);
  });

  it('serves each download from public/, with its size in the label', () => {
    for (const { href, label } of downloads) {
      // From this file's folder: Vite rewrites `new URL(…, import.meta.url)` as an asset import
      const file = readFileSync(
        join(dirname(fileURLToPath(import.meta.url)), '../public', href),
      );

      expect(label).toContain(
        `(PDF, ${formatFileSize({ bytes: file.byteLength })})`,
      );
    }
  });

  it('links Media kit to its planned page (D3)', () => {
    expect(about.materials.items.at(-1)).toMatchObject({
      href: '/media-kit',
      label: 'Media kit',
    });
  });

  it('gives every link segment a destination', () => {
    for (const segment of about.bio.flat()) {
      if (segment.kind === 'link') {
        expect(segment.href).not.toBe('');
        expect(segment.href).not.toBe('#');
      }
    }
  });
});
