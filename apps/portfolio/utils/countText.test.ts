import { describe, expect, it } from 'vitest';

import { countText, formatTextCount } from './countText';

const SHORT_BIO =
  "Daniel Yuschick is a Design Systems Architect who thrives at the intersection of design and development, specializing in turning design intent into accessible, AI-ready design systems that teams actually want to use. Also a fiction author, he brings a storyteller's lens to his work.";

const REGULAR_BIO =
  "Daniel Yuschick thrives at the intersection of design and development, specializing in turning design intent into accessible, AI-ready design systems that teams actually want to use. As a Design Systems Architect, he is dedicated to bridging the gaps between design, code, and people, while mentoring through Helsinki-based non-profits Codebar and Hive Helsinki. Also a fiction author, Daniel brings a storyteller's lens to his work, balanced with a love for great chocolate and beautiful tattoos.";

describe('countText', () => {
  it("matches Figma's figures for both bios (media-kit D5)", () => {
    expect(countText({ text: SHORT_BIO })).toEqual({
      characters: 283,
      words: 44,
    });
    expect(countText({ text: REGULAR_BIO })).toEqual({
      characters: 497,
      words: 74,
    });
  });

  it('counts nothing in an empty string', () => {
    expect(countText({ text: '' })).toEqual({ characters: 0, words: 0 });
  });

  it('ignores leading and trailing whitespace for words, not characters', () => {
    expect(countText({ text: '  two words \n' })).toEqual({
      characters: 13,
      words: 2,
    });
  });

  it('counts an emoji as one character', () => {
    expect(countText({ text: 'hot 🍫' })).toEqual({
      characters: 5,
      words: 2,
    });
  });
});

describe('formatTextCount', () => {
  it('writes the subtitle Figma draws', () => {
    expect(formatTextCount({ text: SHORT_BIO })).toBe(
      '44 words // 283 characters',
    );
  });
});
