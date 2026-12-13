import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EmbedBlock } from './EmbedBlock';

const href = 'https://codepen.io/someone/pen/abc';

describe('EmbedBlock', () => {
  it('loads the demo only when asked, then focuses it (article D21)', () => {
    render(<EmbedBlock href={href} provider="codepen" title="A demo" />);

    expect(screen.queryByTitle('A demo')).toBeNull();

    fireEvent.click(
      screen.getByRole('button', { name: 'Load the demo: A demo' }),
    );

    expect(document.activeElement).toBe(screen.getByTitle('A demo'));
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('keeps the link out, before and after', () => {
    render(<EmbedBlock href={href} provider="codepen" title="A demo" />);

    const link = { name: 'Open on CodePen: A demo' };

    expect(screen.getByRole('link', link).getAttribute('href')).toBe(href);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('link', link).getAttribute('href')).toBe(href);
  });
});
