import {
  changeWithCode,
  changeWithoutCode,
  replacedChange,
} from '@portfolio-content/articles/updates.mock';
import { Announcer } from '@portfolio-patterns/Announcer';
import { render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ArticleNote } from './ArticleNote';

class ObserverStub {
  disconnect = vi.fn();
  observe = vi.fn();
  unobserve = vi.fn();
}

function renderNote(note: ReactNode) {
  return render(<Announcer>{note}</Announcer>);
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', ObserverStub);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ArticleNote', () => {
  it('is a group named by its title, with no heading (article D29)', () => {
    renderNote(<ArticleNote change={changeWithoutCode} date="2026-12-14" />);

    const note = screen.getByRole('group', { name: changeWithoutCode.title });

    expect(screen.queryByRole('heading')).toBeNull();
    expect(note.hasAttribute('aria-live')).toBe(false);
  });

  it('holds the date, each paragraph of text and the sources as links', () => {
    renderNote(<ArticleNote change={changeWithoutCode} date="2026-12-14" />);

    const note = screen.getByRole('group', { name: changeWithoutCode.title });
    const time = note.querySelector('time');

    expect(time?.getAttribute('dateTime')).toBe('2026-12-14');
    expect(time?.parentElement?.textContent).toBe('Updated 14 Dec 2026');
    expect(note.textContent).toContain(
      'The min() and max() fallback is no longer needed.',
    );
    expect(note.textContent).toContain(
      'There is no replacement code, because none is needed.',
    );
    expect(
      within(note)
        .getByRole('link', { name: /MDN: clamp\(\)/ })
        .getAttribute('href'),
    ).toBe('https://developer.mozilla.org/docs/Web/CSS/clamp');
    expect(note.querySelector('pre')).toBeNull();
  });

  it('follows its Callout with the code, named by its place among the code (article D18, D29)', () => {
    renderNote(
      <ArticleNote
        change={changeWithCode}
        codeLabel="CSS code 2"
        date="2026-12-14"
      />,
    );

    const note = screen.getByRole('group', { name: changeWithCode.title });

    expect(note.querySelector('pre')?.textContent).toBe(
      changeWithCode.code.code,
    );
    expect(
      within(note).getByRole('button', { name: 'Copy: CSS code 2' }),
    ).toBeDefined();
  });

  it('leaves out the sources when a change has none', () => {
    renderNote(<ArticleNote change={replacedChange} date="2021-03-21" />);

    const note = screen.getByRole('group', { name: replacedChange.title });

    expect(note.textContent).not.toContain('Sources');
    expect(within(note).queryByRole('link')).toBeNull();
  });
});
