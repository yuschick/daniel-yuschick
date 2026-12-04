import { describe, expect, it } from 'vitest';

import { getTypographyProps } from './getTypographyProps';
import type { GetTypographyPropsOptions } from './Typography.types';

function renderTypographyProps(
  options: Partial<GetTypographyPropsOptions> = {},
) {
  return getTypographyProps({
    casing: 'default',
    dateTime: undefined,
    htmlAttributes: {},
    intent: 'neutral',
    size: 'm',
    weight: 'default',
    ...options,
  });
}

describe('getTypographyProps', () => {
  describe('resolving classes', () => {
    it('resolves the root class from each variant', () => {
      const { rootProps } = renderTypographyProps({
        casing: 'uppercase',
        intent: 'highlight',
        size: 'xl',
        weight: 'light',
      });

      expect(rootProps.className).toContain('typography');
      expect(rootProps.className).toContain('size-xl');
      expect(rootProps.className).toContain('weight-light');
      expect(rootProps.className).toContain('casing-uppercase');
      expect(rootProps.className).toContain('intent-highlight');
    });

    it('resolves a class for every default variant, so nothing is inherited (D14)', () => {
      const { rootProps } = renderTypographyProps();
      const classNames = rootProps.className?.split(' ') ?? [];

      expect(classNames).toHaveLength(5);
      expect(rootProps.className).toContain('size-m');
      expect(rootProps.className).toContain('weight-default');
      expect(rootProps.className).toContain('casing-default');
      expect(rootProps.className).toContain('intent-neutral');
    });
  });

  describe('merging props', () => {
    it('passes dateTime to the root when it is given (D7)', () => {
      const { rootProps } = renderTypographyProps({
        dateTime: '2026-12-04',
      });

      expect(rootProps.dateTime).toBe('2026-12-04');
    });

    it('gives the root no dateTime when none is given', () => {
      const { rootProps } = renderTypographyProps();

      expect(rootProps.dateTime).toBeUndefined();
    });

    it('passes other attributes to the root', () => {
      const { rootProps } = renderTypographyProps({
        htmlAttributes: {
          'aria-describedby': 'description',
          id: 'intro',
          lang: 'fi',
          title: 'Intro',
        },
      });

      expect(rootProps.id).toBe('intro');
      expect(rootProps.lang).toBe('fi');
      expect(rootProps.title).toBe('Intro');
      expect(rootProps['aria-describedby']).toBe('description');
    });

    it('never gives the root a role or a tab stop', () => {
      const { rootProps } = renderTypographyProps();

      expect(rootProps).not.toHaveProperty('role');
      expect(rootProps).not.toHaveProperty('tabIndex');
    });
  });
});
