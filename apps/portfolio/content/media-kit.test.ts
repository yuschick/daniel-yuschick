import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { formatFileSize } from '@portfolio-utils/formatFileSize';
import { describe, expect, it } from 'vitest';

import { mediaKit } from './media-kit';
import { site } from './site';

/** A file in `assets/`, read from this file's folder. */
function asset(fileName: string): Buffer {
  return readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), '../assets', fileName),
  );
}

const downloads = [...mediaKit.headshots.items, ...mediaKit.logoMarks.items];

describe('mediaKit', () => {
  it('imports each download from the file its saved name names (D4)', () => {
    for (const { fileName, image } of downloads) {
      expect(asset(fileName).byteLength).toBeGreaterThan(0);
      expect(image.src.split('/').at(-1)).toBe(fileName);
    }
  });

  it("names each headshot's real size in its label (D4)", () => {
    for (const { fileName, label } of mediaKit.headshots.items) {
      const format = fileName.split('.').at(-1)?.toUpperCase();

      expect(label).toBe(
        `Download ${String(format === 'JPEG' ? 'JPG' : format)} (${formatFileSize({ bytes: asset(fileName).byteLength })})`,
      );
    }
  });

  it('labels the SVGs with no size (D4)', () => {
    for (const { label } of mediaKit.logoMarks.items) {
      expect(label).toBe('Download SVG');
    }
  });

  it("derives the official headshot's pixel size from the import (D4)", () => {
    const [official] = mediaKit.headshots.items;

    expect(official?.subtitle).toBe(
      `${String(official?.image.width)} × ${String(official?.image.height)} px`,
    );
  });

  it("links each profile to the footer's own href (D12)", () => {
    for (const { href, term } of mediaKit.profiles.items) {
      if (href !== undefined) {
        expect(
          site.footer.links.find((link) => link.label === term)?.href,
        ).toBe(href);
      }
    }
  });
});
