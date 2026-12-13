import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Contents } from './Contents';
import { ContentsBar } from './ContentsBar';

const items = [
  { id: 'one', title: 'One' },
  { id: 'two', title: 'Two' },
];

/** jsdom has neither observer, so a stand-in records what it's given. */
class ObserverStub {
  static instances: ObserverStub[] = [];

  callback: IntersectionObserverCallback;
  disconnect = vi.fn();
  targets: Element[] = [];
  unobserve = vi.fn();

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    ObserverStub.instances.push(this);
  }

  observe(target: Element) {
    this.targets.push(target);
  }
}

/** Reports whether an element is above the line its observer draws. */
function report({
  id,
  isIntersecting,
}: {
  id: string;
  isIntersecting: boolean;
}) {
  act(() => {
    for (const { callback, targets } of ObserverStub.instances) {
      const target = targets.find((element) => element.id === id);

      if (target) {
        // The hooks read only these fields, and jsdom can't build a real
        // entry, so partial ones stand in for it and the observer (TS-09)
        callback(
          [{ isIntersecting, target } as unknown as IntersectionObserverEntry],
          {} as unknown as IntersectionObserver,
        );
      }
    }
  });
}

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

  it('shows the bar only while the article is under the header (article D10)', () => {
    render(
      <div id="article">
        {headings}
        <ContentsBar items={items} label="On this page" />
      </div>,
    );

    const bar = document.querySelector('[data-contents-bar]');

    expect(bar?.hasAttribute('data-shown')).toBe(false);
    report({ id: 'article', isIntersecting: true });
    expect(bar?.hasAttribute('data-shown')).toBe(true);
    report({ id: 'article', isIntersecting: false });
    expect(bar?.hasAttribute('data-shown')).toBe(false);
  });

  it("names the bar's button with the current section", () => {
    render(
      <div id="article">
        {headings}
        <ContentsBar items={items} label="On this page" />
      </div>,
    );

    expect(screen.getByRole('button', { name: 'On this page' })).toBeDefined();
    report({ id: 'two', isIntersecting: true });
    expect(
      screen.getByRole('button', { name: 'On this page: Two' }),
    ).toBeDefined();
  });
});
