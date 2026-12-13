import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Contents } from './Contents';
import { ObserverStub, report } from './observer.mock';

const items = [
  { id: 'one', title: 'One' },
  { id: 'two', title: 'Two' },
];

const headings = (
  <>
    <h2 id="one">One</h2>
    <h2 id="two">Two</h2>
  </>
);

describe('Contents', () => {
  beforeEach(() => {
    ObserverStub.instances = [];
    vi.stubGlobal('IntersectionObserver', ObserverStub);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        disconnect = vi.fn();
        observe = vi.fn();
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('marks the last section passed, and unmarks it going back (article D14)', () => {
    render(
      <>
        {headings}
        <Contents items={items} />
      </>,
    );

    const current = () =>
      screen
        .getAllByRole('link')
        .filter((link) => link.getAttribute('aria-current') === 'true')
        .map((link) => link.textContent);

    expect(current()).toEqual([]);
    report({ id: 'one', isIntersecting: true });
    expect(current()).toEqual(['One']);
    report({ id: 'two', isIntersecting: true });
    expect(current()).toEqual(['Two']);
    report({ id: 'two', isIntersecting: false });
    expect(current()).toEqual(['One']);
  });
});
