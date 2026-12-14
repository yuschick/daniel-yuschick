import { describe, expect, it } from 'vitest';

import type { GetBadgePropsOptions } from './Badge.types';
import { getBadgeProps } from './getBadgeProps';

const INTENTS: GetBadgePropsOptions['intent'][] = [
  'neutral',
  'notice',
  'attention',
  'positive',
  'negative',
];

function renderBadgeProps(options: Partial<GetBadgePropsOptions> = {}) {
  return getBadgeProps({ htmlAttributes: {}, intent: 'neutral', ...options });
}

describe('getBadgeProps', () => {
  it.each(INTENTS)(
    'gives the root its own class and only the %s intent class',
    (intent) => {
      const { rootProps } = renderBadgeProps({ intent });

      expect(rootProps.className?.split(' ')).toHaveLength(2);
      expect(rootProps.className).toContain('badge');
      expect(rootProps.className).toContain(`intent-${intent}`);
    },
  );

  it('passes other attributes to the root, beside its classes', () => {
    const { rootProps } = renderBadgeProps({
      htmlAttributes: {
        'aria-describedby': 'description',
        id: 'topic',
        lang: 'fi',
        title: 'Topic',
      },
    });

    expect(rootProps).toMatchObject({
      'aria-describedby': 'description',
      id: 'topic',
      lang: 'fi',
      title: 'Topic',
    });
    expect(rootProps.className).toContain('intent-neutral');
  });

  it('adds no role, name or tab stop (D9)', () => {
    const { rootProps } = renderBadgeProps();

    expect(Object.keys(rootProps)).toEqual(['className']);
  });
});
