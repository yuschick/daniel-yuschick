import { describe, expect, it, vi } from 'vitest';

import { getBreadcrumbsItemProps } from './getBreadcrumbsItemProps';

describe('getBreadcrumbsItemProps', () => {
  it('gives the link its fixed intent and variant, and nothing else', () => {
    const { anchorProps } = getBreadcrumbsItemProps({
      htmlAttributes: { id: 'work' },
    });

    expect(anchorProps).toEqual({ intent: 'brand', variant: 'inline' });
  });

  it('marks the current page, with its class', () => {
    const { currentProps } = getBreadcrumbsItemProps({
      htmlAttributes: { id: 'posti' },
    });

    expect(currentProps['aria-current']).toBe('page');
    expect(currentProps.className).toContain('current');
    expect(currentProps.id).toBeUndefined();
  });

  it("gives the <li> its class and the consumer's attributes", () => {
    const handleClick = vi.fn();
    const { itemProps } = getBreadcrumbsItemProps({
      htmlAttributes: { id: 'work', onClick: handleClick, title: 'Work' },
    });

    expect(itemProps.className).toContain('item');
    expect(itemProps.id).toBe('work');
    expect(itemProps.title).toBe('Work');
    expect(itemProps.onClick).toBe(handleClick);
    expect(itemProps['aria-current']).toBeUndefined();
  });
});
