import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useIndicator } from './useIndicator';

const disconnect = vi.fn();

const List = function List({ currentId }: { currentId?: string }) {
  const { listRef } = useIndicator({ currentId });

  return (
    <ol ref={listRef}>
      {['one', 'two'].map((id) => (
        <li key={id}>
          <a
            aria-current={id === currentId ? 'true' : undefined}
            href={`#${id}`}
          >
            {id}
          </a>
        </li>
      ))}
    </ol>
  );
};

describe('useIndicator', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        disconnect = disconnect;
        observe = vi.fn();
      },
    );
    // jsdom has no layout, so each link's place comes from its text
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(
      function offsetTop(this: HTMLElement) {
        return this.textContent === 'two' ? 40 : 0;
      },
    );
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(24);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('follows the current item, and has no size without one (article D14)', () => {
    const { rerender, unmount } = render(<List />);
    const read = (name: string) =>
      screen
        .getByRole('list')
        .style.getPropertyValue(`--table-of-contents-${name}-indicator`);

    expect(read('size')).toBe('0px');

    rerender(<List currentId="two" />);
    expect(read('offset')).toBe('40px');
    expect(read('size')).toBe('24px');

    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
