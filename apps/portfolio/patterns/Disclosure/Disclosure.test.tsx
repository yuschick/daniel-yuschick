import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Disclosure } from './Disclosure';

/** The native disclosure and its summary. */
function renderDisclosure({ context }: { context?: string }) {
  const { container } = render(
    <Disclosure context={context} summary="Key points">
      <p>A point</p>
    </Disclosure>,
  );
  const details = container.querySelector('details');
  const summary = container.querySelector('summary');

  if (!details || !summary) {
    throw new Error('Disclosure renders no <details> and <summary>.');
  }

  return { details, summary };
}

describe('Disclosure', () => {
  it('is a native <details> with its summary first, closed on load (D6)', () => {
    const { details, summary } = renderDisclosure({});

    expect(details.open).toBe(false);
    expect(details.firstElementChild).toBe(summary);
    expect(summary.textContent).toBe('Key points');
  });

  it('keeps the panel in the document, so find-in-page reaches it (D6)', () => {
    renderDisclosure({});

    expect(screen.getByText('A point').closest('details')).not.toBeNull();
  });

  it('names the summary with its context when given one (D6)', () => {
    const { summary } = renderDisclosure({ context: 'Posti' });

    expect(summary.getAttribute('aria-label')).toBe('Key points: Posti');
  });

  it('keeps its visible label as its name with no context (D6)', () => {
    const { summary } = renderDisclosure({});

    expect(summary.hasAttribute('aria-label')).toBe(false);
  });

  it('hides the chevron from assistive technology (D6)', () => {
    const { summary } = renderDisclosure({});

    const chevron = summary.querySelector('svg');

    expect(chevron).not.toBeNull();
    expect(chevron?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('opens and closes from its summary, the only control (D6)', () => {
    const { details, summary } = renderDisclosure({});

    // Enter and Space activate a <summary> natively; jsdom has no keyboard
    // activation, so the click stands in for it, and the build checks the
    // keys by hand (work, Done when)
    fireEvent.click(summary);
    expect(details.open).toBe(true);

    fireEvent.click(summary);
    expect(details.open).toBe(false);
  });
});
