import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ObserverStub, report } from './observer.mock';
import { useIsReading } from './useIsReading';

const Bar = function Bar() {
  const { barRef, isReading } = useIsReading();

  return <div ref={barRef}>{isReading ? 'reading' : 'waiting'}</div>;
};

describe('useIsReading', () => {
  beforeEach(() => {
    ObserverStub.instances = [];
    vi.stubGlobal('IntersectionObserver', ObserverStub);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is true while the article is under the header', () => {
    render(
      <div id="article">
        <Bar />
      </div>,
    );

    expect(screen.getByText('waiting')).toBeDefined();
    report({ id: 'article', isIntersecting: true });
    expect(screen.getByText('reading')).toBeDefined();
    report({ id: 'article', isIntersecting: false });
    expect(screen.getByText('waiting')).toBeDefined();
  });

  it('waits for an aside that runs down beside the article (article D10)', () => {
    render(
      <>
        <div data-contents-aside="" id="aside" />
        <div id="article">
          <Bar />
        </div>
      </>,
    );

    report({ id: 'aside', isIntersecting: true });
    report({ id: 'article', isIntersecting: true });
    expect(screen.getByText('waiting')).toBeDefined();
    report({ id: 'aside', isIntersecting: false });
    expect(screen.getByText('reading')).toBeDefined();
  });
});
