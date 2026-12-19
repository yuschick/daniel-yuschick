import { render } from '@testing-library/react';
import type { StaticImageData } from 'next/image';
import { describe, expect, it } from 'vitest';

import { ThemedImage } from './ThemedImage';

const imageNamed = (name: string): StaticImageData => ({
  height: 1080,
  src: `/_next/static/media/${name}.png`,
  width: 1920,
});

const pair = { dark: imageNamed('dark'), light: imageNamed('light') };

const renderImages = (element: React.ReactElement) => [
  ...render(element).container.querySelectorAll('img'),
];

describe('ThemedImage', () => {
  it('renders both versions of a pair with one alt and their own class', () => {
    const images = renderImages(
      <ThemedImage alt="A platform" sizes="100vw" src={pair} />,
    );

    expect(images.map((image) => image.alt)).toEqual([
      'A platform',
      'A platform',
    ]);
    expect(decodeURIComponent(images[0]?.src ?? '')).toContain('dark.png');
    expect(decodeURIComponent(images[1]?.src ?? '')).toContain('light.png');
    expect(images[0]?.className).not.toBe(images[1]?.className);
  });

  it('keeps an eager pair lazy, so the hidden version is never fetched', () => {
    const images = renderImages(
      <ThemedImage alt="" isEager sizes="100vw" src={pair} />,
    );

    for (const image of images) {
      expect(image.getAttribute('loading')).toBe('lazy');
      expect(image.getAttribute('fetchpriority')).toBe('high');
    }
  });

  it('renders a single image once, eager when asked', () => {
    const images = renderImages(
      <ThemedImage alt="" isEager sizes="100vw" src={pair.dark} />,
    );

    expect(images).toHaveLength(1);
    expect(images[0]?.getAttribute('loading')).toBe('eager');
    expect(images[0]?.getAttribute('fetchpriority')).toBe('high');
  });
});
