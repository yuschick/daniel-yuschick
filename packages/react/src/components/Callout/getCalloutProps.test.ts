import { describe, expect, it } from 'vitest';

import {
  CheckIcon,
  CircleAlertIcon,
  InfoIcon,
  TriangleAlertIcon,
} from '@dy/icons/react';

import type { GetCalloutPropsOptions } from './Callout.types';
import { getCalloutProps } from './getCalloutProps';

function renderCalloutProps(options: Partial<GetCalloutPropsOptions> = {}) {
  return getCalloutProps({ htmlAttributes: {}, intent: 'notice', ...options });
}

describe('getCalloutProps', () => {
  it.each([
    { icon: InfoIcon, intent: 'notice' },
    { icon: TriangleAlertIcon, intent: 'attention' },
    { icon: CheckIcon, intent: 'positive' },
    { icon: CircleAlertIcon, intent: 'negative' },
  ] satisfies {
    icon: unknown;
    intent: GetCalloutPropsOptions['intent'];
  }[])(
    'gives $intent its own icon and only its own intent class',
    ({ icon, intent }) => {
      const result = renderCalloutProps({ intent });

      expect(result.icon).toBe(icon);
      expect(result.rootProps.className?.split(' ')).toHaveLength(2);
      expect(result.rootProps.className).toContain('callout');
      expect(result.rootProps.className).toContain(`intent-${intent}`);
    },
  );

  it('passes other attributes to the root, beside its classes', () => {
    const { rootProps } = renderCalloutProps({
      htmlAttributes: {
        'aria-labelledby': 'title',
        id: 'result',
        role: 'group',
        tabIndex: -1,
      },
    });

    expect(rootProps).toMatchObject({
      'aria-labelledby': 'title',
      id: 'result',
      role: 'group',
      tabIndex: -1,
    });
    expect(rootProps.className).toContain('intent-notice');
  });

  it('adds no role, name, tab stop or live region of its own', () => {
    const { rootProps } = renderCalloutProps();

    expect(Object.keys(rootProps)).toEqual(['className']);
  });
});
