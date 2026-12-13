import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ObserverStub, report } from './observer.mock';
import { useCurrentSection } from './useCurrentSection';

const items = [
  { id: 'one', title: 'One' },
  { id: 'two', title: 'Two' },
];

const Current = function Current() {
  const { currentItem } = useCurrentSection({ items });

  return <p>{currentItem?.title ?? 'None'}</p>;
};

describe('useCurrentSection', () => {
  beforeEach(() => {
    ObserverStub.instances = [];
    vi.stubGlobal('IntersectionObserver', ObserverStub);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is the last section passed, and none before the first (article D14)', () => {
    render(
      <>
        <div id="one" />
        <div id="two" />
        <Current />
      </>,
    );

    expect(screen.getByText('None')).toBeDefined();
    report({ id: 'one', isIntersecting: true });
    report({ id: 'two', isIntersecting: true });
    expect(screen.getByText('Two')).toBeDefined();
    report({ id: 'two', isIntersecting: false });
    expect(screen.getByText('One')).toBeDefined();
  });
});
