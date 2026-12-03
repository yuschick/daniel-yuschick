import { createElement, Fragment } from 'react';
import { describe, expect, it } from 'vitest';

import type { CardPart, GetCardPropsOptions } from './Card.types';
import { CardActions } from './CardActions';
import { CardContent } from './CardContent';
import { CardMedia } from './CardMedia';
import { CardTitle } from './CardTitle';
import {
  getCardMediaProps,
  getCardPartProps,
  getCardProps,
} from './getCardProps';

// getCardProps validates children without rendering them, so they need no keys.
const media = createElement(CardMedia, null, 'media');
const title = createElement(CardTitle, null, 'title');
const content = createElement(CardContent, null, 'content');
const actions = createElement(CardActions, null, 'actions');

function renderCardProps(options: Partial<GetCardPropsOptions> = {}) {
  return getCardProps({
    children: [title, content, actions],
    htmlAttributes: {},
    ...options,
  });
}

const CARD_PARTS = [
  'title',
  'content',
  'actions',
] as const satisfies readonly CardPart[];

/** Every invalid render throws through the logger, with Card's scope. */
const CARD_ERROR = /^\[@dy-react\/card\] /;

describe('getCardProps', () => {
  describe('validating children', () => {
    it('accepts Title, Content and Actions without Media', () => {
      expect(() => renderCardProps()).not.toThrow();
    });

    it('accepts Media, Title, Content and Actions', () => {
      expect(() =>
        renderCardProps({ children: [media, title, content, actions] }),
      ).not.toThrow();
    });

    it('skips null, undefined and booleans, so parts can be conditional', () => {
      expect(() =>
        renderCardProps({
          children: [false, null, title, undefined, content, true, actions],
        }),
      ).not.toThrow();
    });

    it.each([
      ['Title', [content, actions], /Card\.Title/],
      ['Content', [title, actions], /Card\.Content/],
      ['Actions', [title, content], /Card\.Actions/],
    ])('throws when %s is missing', (_part, children, partName) => {
      expect(() => renderCardProps({ children })).toThrow(CARD_ERROR);
      expect(() => renderCardProps({ children })).toThrow(partName);
    });

    it.each([
      ['Media', [media, media, title, content, actions]],
      ['Title', [title, title, content, actions]],
      ['Content', [title, content, content, actions]],
      ['Actions', [title, content, actions, actions]],
    ])('throws when %s appears twice', (part, children) => {
      expect(() => renderCardProps({ children })).toThrow(CARD_ERROR);
      expect(() => renderCardProps({ children })).toThrow(
        new RegExp(`Card\\.${part}.*more than once`),
      );
    });

    it.each([
      ['Content before Title', [content, title, actions]],
      ['Actions before Content', [title, actions, content]],
      ['Media after Title', [title, media, content, actions]],
      ['Media last', [title, content, actions, media]],
    ])('throws when the parts are out of order: %s', (_case, children) => {
      expect(() => renderCardProps({ children })).toThrow(CARD_ERROR);
      expect(() => renderCardProps({ children })).toThrow(/order/);
    });

    it.each([
      ['text', 'A loose string'],
      ['a number', 42],
      ['a Fragment', createElement(Fragment, null, title)],
      ['a native element', createElement('div', null, 'wrapper')],
      [
        'a consumer wrapper component',
        createElement(function CardTitleWrapper() {
          return createElement(CardTitle, null, 'wrapped');
        }),
      ],
    ])('throws when a child is %s', (_case, child) => {
      const children = [child, title, content, actions];

      expect(() => renderCardProps({ children })).toThrow(CARD_ERROR);
      expect(() => renderCardProps({ children })).toThrow(/direct children/);
    });

    it('throws on every invalid render, never deduplicating', () => {
      const children = [title, content];

      expect(() => renderCardProps({ children })).toThrow(CARD_ERROR);
      expect(() => renderCardProps({ children })).toThrow(CARD_ERROR);
      expect(() => renderCardProps({ children })).toThrow(CARD_ERROR);
    });
  });

  describe('resolving classes', () => {
    it('resolves the root class', () => {
      const { rootProps } = renderCardProps();

      expect(rootProps.className).toContain('card');
    });
  });

  describe('merging props', () => {
    it('passes other attributes to the root', () => {
      const { rootProps } = renderCardProps({
        htmlAttributes: {
          'aria-describedby': 'description',
          id: 'case-study',
          title: 'Case study',
        },
      });

      expect(rootProps.id).toBe('case-study');
      expect(rootProps.title).toBe('Case study');
      expect(rootProps['aria-describedby']).toBe('description');
    });

    it('never gives the root a role, a name, a tab stop or a style', () => {
      const { rootProps } = renderCardProps();

      expect(rootProps).not.toHaveProperty('role');
      expect(rootProps).not.toHaveProperty('aria-label');
      expect(rootProps).not.toHaveProperty('tabIndex');
      expect(rootProps).not.toHaveProperty('style');
    });
  });
});

describe('getCardMediaProps', () => {
  it('resolves the media class and the object-fit class', () => {
    const { rootProps } = getCardMediaProps({
      htmlAttributes: {},
      objectFit: 'contain',
    });

    expect(rootProps.className).toContain('media');
    expect(rootProps.className).toContain('object-fit-contain');
    expect(rootProps.className).not.toContain('object-fit-cover');
  });

  it('resolves the cover class', () => {
    const { rootProps } = getCardMediaProps({
      htmlAttributes: {},
      objectFit: 'cover',
    });

    expect(rootProps.className).toContain('object-fit-cover');
  });

  it('sets no inline style, because the 16 / 9 ratio lives in the CSS', () => {
    const { rootProps } = getCardMediaProps({
      htmlAttributes: {},
      objectFit: 'cover',
    });

    expect(rootProps).not.toHaveProperty('style');
  });

  it('passes other attributes to the root, with no role or tab stop', () => {
    const { rootProps } = getCardMediaProps({
      htmlAttributes: { id: 'media' },
      objectFit: 'cover',
    });

    expect(rootProps.id).toBe('media');
    expect(rootProps).not.toHaveProperty('role');
    expect(rootProps).not.toHaveProperty('tabIndex');
  });
});

describe('getCardPartProps', () => {
  it.each(CARD_PARTS)(
    'resolves the %s class',
    (part) => {
      const { rootProps } = getCardPartProps({ htmlAttributes: {}, part });

      expect(rootProps.className).toContain(part);
    },
  );

  it('passes other attributes to the root, with no role or tab stop', () => {
    const { rootProps } = getCardPartProps({
      htmlAttributes: { 'aria-describedby': 'note', id: 'title' },
      part: 'title',
    });

    expect(rootProps.id).toBe('title');
    expect(rootProps['aria-describedby']).toBe('note');
    expect(rootProps).not.toHaveProperty('role');
    expect(rootProps).not.toHaveProperty('tabIndex');
  });
});
