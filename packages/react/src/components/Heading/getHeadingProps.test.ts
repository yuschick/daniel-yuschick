import { describe, expect, it } from 'vitest';

import { getHeadingProps } from './getHeadingProps';
import type { GetHeadingPropsOptions } from './Heading.types';

function renderHeadingProps(options: Partial<GetHeadingPropsOptions> = {}) {
  return getHeadingProps({
    htmlAttributes: {},
    intent: 'strong',
    size: 'm',
    ...options,
  });
}

describe('getHeadingProps', () => {
  describe('resolving classes', () => {
    it('resolves the root class from each variant', () => {
      const { rootProps } = renderHeadingProps({
        intent: 'neutral',
        size: 'xl',
      });

      expect(rootProps.className).toContain('heading');
      expect(rootProps.className).toContain('size-xl');
      expect(rootProps.className).toContain('intent-neutral');
    });

    it('resolves the 2xs size class', () => {
      const { rootProps } = renderHeadingProps({ size: '2xs' });

      expect(rootProps.className).toContain('size-2xs');
    });

    it('resolves the default variants', () => {
      const { rootProps } = renderHeadingProps();

      expect(rootProps.className).toContain('size-m');
      expect(rootProps.className).toContain('intent-strong');
    });
  });

  describe('merging props', () => {
    it('passes other attributes to the root', () => {
      const { rootProps } = renderHeadingProps({
        htmlAttributes: {
          'aria-describedby': 'description',
          id: 'services',
          title: 'Services',
        },
      });

      expect(rootProps.id).toBe('services');
      expect(rootProps.title).toBe('Services');
      expect(rootProps['aria-describedby']).toBe('description');
    });

    it('never gives the root a role, a level or a tab stop', () => {
      const { rootProps } = renderHeadingProps();

      expect(rootProps).not.toHaveProperty('role');
      expect(rootProps).not.toHaveProperty('aria-level');
      expect(rootProps).not.toHaveProperty('tabIndex');
    });
  });
});
