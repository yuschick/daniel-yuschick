import type { CodeLanguage } from '@portfolio-content/code-languages';

export interface CodeBlockProps {
  /** The code, shown and copied exactly as written. */
  code: string;
  /** What names the block and its copy button, unique on the page, such as "TSX code 3". */
  label: string;
  language: CodeLanguage;
}
