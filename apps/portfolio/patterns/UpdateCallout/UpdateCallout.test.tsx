import { sampleUpdates } from '@portfolio-content/articles/updates.mock';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { UpdateCallout } from './UpdateCallout';

const [latest] = sampleUpdates;

if (latest === undefined) {
  throw new Error('The sample has no update.');
}

describe('UpdateCallout', () => {
  it('titles the update by its date, in a time, then gives its summary (article D27)', () => {
    const { container } = render(<UpdateCallout update={latest} />);
    const time = container.querySelector('time');

    expect(time?.getAttribute('dateTime')).toBe('2026-12-14');
    expect(time?.parentElement?.textContent).toBe('Updated 14 Dec 2026');
    expect(container.textContent).toContain(latest.summary);
    expect(container.textContent).not.toContain('The original');
  });

  it('says the original in a publication lacks the update', () => {
    const { container } = render(
      <UpdateCallout
        publication={{
          href: 'https://example.com/a',
          name: 'Smashing Magazine',
        }}
        update={latest}
      />,
    );

    expect(container.textContent).toContain(
      'The original on Smashing Magazine doesn’t have this update.',
    );
  });

  it("isn't a heading, a landmark or a live region", () => {
    const { container } = render(<UpdateCallout update={latest} />);

    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.queryByRole('region')).toBeNull();
    expect(screen.queryByRole('group')).toBeNull();
    expect(container.querySelector('[aria-live], [role]')).toBeNull();
  });
});
