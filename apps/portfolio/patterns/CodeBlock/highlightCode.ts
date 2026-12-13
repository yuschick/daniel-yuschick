import type { CodeLanguage } from '@portfolio-content/code-languages';
import type { ThemeRegistrationRaw } from 'shiki/core';
import { createHighlighterCoreSync } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import bash from 'shiki/langs/bash.mjs';
import css from 'shiki/langs/css.mjs';
import html from 'shiki/langs/html.mjs';
import js from 'shiki/langs/javascript.mjs';
import json from 'shiki/langs/json.mjs';
import jsonc from 'shiki/langs/jsonc.mjs';
import jsx from 'shiki/langs/jsx.mjs';
import tsx from 'shiki/langs/tsx.mjs';
import ts from 'shiki/langs/typescript.mjs';

const CODE_ROLES = [
  'comment',
  'keyword',
  'name',
  'plain',
  'punctuation',
  'string',
] as const;

/**
 * What a run of code is, which CodeBlock's CSS colors from our tokens
 * (article D15). `plain` is everything else.
 */
export type CodeRole = (typeof CODE_ROLES)[number];

/** A run of code on one line. */
export interface CodeToken {
  role: CodeRole;
  text: string;
}

/**
 * shiki themes assign colors, and ours are tokens in CSS. So each role has a
 * stand-in color, never shown, that `highlightCode` turns back into the role.
 */
const ROLE_COLORS = {
  comment: '#000001',
  keyword: '#000002',
  name: '#000003',
  plain: '#000000',
  punctuation: '#000004',
  string: '#000005',
} satisfies Record<CodeRole, string>;

const ROLES_BY_COLOR = new Map<string, CodeRole>(
  CODE_ROLES.map((role) => [ROLE_COLORS[role], role]),
);

/** The TextMate scopes of each role, matched to the frames' sample. */
const ROLE_SCOPES = {
  comment: ['comment', 'punctuation.definition.comment'],
  keyword: [
    'keyword.control',
    'keyword.operator.expression',
    'keyword.operator.new',
    'storage',
    'support.type.primitive',
    'support.type.builtin',
  ],
  name: [
    'constant.language',
    'constant.numeric',
    'entity.name',
    'entity.other.attribute-name.class.css',
    'entity.other.attribute-name.id.css',
    'entity.other.attribute-name.pseudo-class.css',
    'entity.other.attribute-name.pseudo-element.css',
    'punctuation.definition.entity.css',
    'support.class',
    'support.function',
  ],
  plain: [
    'entity.other.attribute-name',
    'support.type.property-name',
    'variable',
  ],
  punctuation: ['keyword.operator', 'meta.brace', 'punctuation'],
  string: ['string', 'punctuation.definition.string', 'punctuation.support'],
} satisfies Record<CodeRole, string[]>;

const theme: ThemeRegistrationRaw = {
  bg: '#ffffff',
  fg: ROLE_COLORS.plain,
  name: 'portfolio-roles',
  settings: CODE_ROLES.map((role) => ({
    scope: ROLE_SCOPES[role],
    settings: { foreground: ROLE_COLORS[role] },
  })),
  type: 'light',
};

/** The articles' JSON has comments, which only its `jsonc` grammar reads. */
const GRAMMARS = {
  bash: 'bash',
  css: 'css',
  html: 'html',
  js: 'javascript',
  json: 'jsonc',
  jsx: 'jsx',
  ts: 'typescript',
  tsx: 'tsx',
} satisfies Record<CodeLanguage, string>;

const highlighter = createHighlighterCoreSync({
  engine: createJavaScriptRegexEngine(),
  langs: [bash, css, html, js, json, jsonc, jsx, ts, tsx],
  themes: [theme],
});

export interface HighlightCodeOptions {
  code: string;
  language: CodeLanguage;
}

/**
 * Splits code into lines of runs, each with its role. It's the only module
 * that knows the highlighter, and only Server Components may import it, so
 * none of it reaches the browser (article D15). The text is never altered.
 *
 * @returns One array of runs per line, empty for a blank line.
 */
export function highlightCode({
  code,
  language,
}: HighlightCodeOptions): CodeToken[][] {
  const { tokens } = highlighter.codeToTokens(code, {
    lang: GRAMMARS[language],
    theme: theme.name ?? '',
  });

  return tokens.map((line) =>
    line.map(({ color, content }) => ({
      role: ROLES_BY_COLOR.get(color?.toLowerCase() ?? '') ?? 'plain',
      text: content,
    })),
  );
}
