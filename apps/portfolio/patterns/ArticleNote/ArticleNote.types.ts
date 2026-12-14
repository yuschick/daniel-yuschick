import type {
  ArticleChangeWithCode,
  ArticleChangeWithoutCode,
} from '@portfolio-content/articles';

/** A change with code, which follows the Callout, named by its place (article D18). */
interface ArticleNoteWithCodeProps {
  change: ArticleChangeWithCode;
  /**
   * What names the change's code and its copy button, counted with the
   * article's other code, such as "CSS code 3" (article D18).
   */
  codeAriaLabel: string;
  /** An ISO 8601 date: its update's. */
  date: string;
}

/** A change with no code, so there's nothing to name. */
interface ArticleNoteWithoutCodeProps {
  change: ArticleChangeWithoutCode;
  codeAriaLabel?: never;
  /** An ISO 8601 date: its update's. */
  date: string;
}

/** A change with code always comes with its name, so its code can't be dropped (TS-08). */
export type ArticleNoteProps =
  ArticleNoteWithCodeProps | ArticleNoteWithoutCodeProps;
