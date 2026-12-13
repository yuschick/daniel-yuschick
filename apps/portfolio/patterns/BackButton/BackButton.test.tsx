import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { BackButton } from './BackButton';

/** Stands in for the Navigation API, which jsdom doesn't have. */
function stubNavigation({ canGoBack }: { canGoBack: boolean }) {
  vi.stubGlobal('navigation', { canGoBack });
}

describe('BackButton', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('goes back when there is a page to go back to (not-found D4)', () => {
    stubNavigation({ canGoBack: true });
    const back = vi
      .spyOn(window.history, 'back')
      .mockImplementation(() => undefined);
    render(<BackButton label="Go back" />);

    fireEvent.click(screen.getByRole('button', { name: 'Go back' }));

    expect(back).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when there is no page to go back to', () => {
    stubNavigation({ canGoBack: false });
    const { container } = render(<BackButton label="Go back" />);

    expect(container.childElementCount).toBe(0);
  });

  it.each([
    { length: 1, shown: 0 },
    { length: 2, shown: 1 },
  ])(
    'without the Navigation API, reads a history of $length',
    ({ length, shown }) => {
      vi.spyOn(window.history, 'length', 'get').mockReturnValue(length);
      render(<BackButton label="Go back" />);

      expect(screen.queryAllByRole('button')).toHaveLength(shown);
    },
  );

  it('keeps its space, hidden, in the server HTML', () => {
    expect(renderToString(<BackButton label="Go back" />)).toContain(
      'data-pending="true"',
    );
  });
});
