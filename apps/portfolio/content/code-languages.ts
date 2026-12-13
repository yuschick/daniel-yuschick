/** The languages a code block can show. */
export type CodeLanguage =
  'bash' | 'css' | 'html' | 'js' | 'json' | 'jsx' | 'ts' | 'tsx';

/** How each language reads in a code block's header. */
const LANGUAGE_LABELS = {
  bash: 'Bash',
  css: 'CSS',
  html: 'HTML',
  js: 'JavaScript',
  json: 'JSON',
  jsx: 'JSX',
  ts: 'TypeScript',
  tsx: 'TSX',
} satisfies Record<CodeLanguage, string>;

export interface LanguageLabelOptions {
  language: CodeLanguage;
}

/** @returns A language's display name, such as "TSX". */
export function languageLabel({ language }: LanguageLabelOptions): string {
  return LANGUAGE_LABELS[language];
}
