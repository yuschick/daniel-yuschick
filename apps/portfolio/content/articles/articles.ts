import { fiveAccessibilityQuickWinsYouCanImplementToday } from './5-accessibility-quick-wins-you-can-implement-today';
import { aDeepDiveIntoCssIndividualTransformProperties } from './a-deep-dive-into-css-individual-transform-properties';
import { accessibleWebAppsWithReactTypescriptAndAllyjs } from './accessible-web-apps-with-react-typescript-and-allyjs';
import { artDirectionWithGatsbyImageAndTheAspectRatioBug } from './art-direction-with-gatsby-image-and-the-aspect-ratio-bug';
import type {
  ArticleBlock,
  ArticleContent,
  ArticleEntry,
  ArticleSlug,
  ArticleText,
} from './article.types';
import { avoidingCommonThemingPitfallsWithReactAndStyledComponents } from './avoiding-common-theming-pitfalls-with-react-and-styled-components';
import { buildingCustomAndLocalizedErrorMessagesWithJoi } from './building-custom-and-localized-error-messages-with-joi';
import { cssLogicalPropertiesAreTheFutureOfTheWebAndI18n } from './css-logical-properties-are-the-future-of-the-web-and-i18n';
import { deepDiveIntoMyNewWebsite } from './deep-dive-into-my-new-website';
import { easyPeasyStoresWithPublicAndPrivateActions } from './easy-peasy-stores-with-public-and-private-actions';
import { fluidTypographyWithCssClampIsMyNewFavoriteThing } from './fluid-typography-with-css-clamp-is-my-new-favorite-thing';
import { gettingDynamicWithCssVariablesAndMediaQueries } from './getting-dynamic-with-css-variables-and-media-queries';
import { improveWebAppAccessibilityWithReactFocusOn } from './improve-web-app-accessibility-with-react-focus-on';
import { keysToAnAccessibilityMindset } from './keys-to-an-accessibility-mindset';
import { lintingDefensiveAndLogicalCssWithStylelintPlugins } from './linting-defensive-and-logical-css-with-stylelint-plugins';
import { logicalCssWithStyledComponentsMixins } from './logical-css-with-styled-components-mixins';
import { manageAccessibleDesignSystemThemesWithCssColorContrast } from './manage-accessible-design-system-themes-with-css-color-contrast';
import { netlifyDeployTreatingWarningsAsErrors } from './netlify-deploy-treating-warnings-as-errors';
import { organicssMixinsForWritingLogicalCss } from './organicss-mixins-for-writing-logical-css';
import { refactoringTrustDebtInYourDesignSystemThroughPredictableReleaseCycles } from './refactoring-trust-debt-in-your-design-system-through-predictable-release-cycles';
import { rhubarbCssMixinsForWritingLogicalCss } from './rhubarb-css-mixins-for-writing-logical-css';
import { simplifyYourColorPaletteWithCssColorMix } from './simplify-your-color-palette-with-css-color-mix';
import { switchingItUpWithHtmlsLatestControl } from './switching-it-up-with-htmls-latest-control';
import { theKeyToGoodComponentDesignIsSelfishness } from './the-key-to-good-component-design-is-selfishness';
import { translatingPlaceholderAltAndTitleTextWithReactIntl } from './translating-placeholder-alt-and-title-text-with-react-intl';
import { whatIveLearnedValidatingWithJoi } from './what-ive-learned-validating-with-joi';

/**
 * Every article by its slug. The type makes a slug without a file, or a file
 * without a slug, fail to compile.
 */
const articlesBySlug = {
  '5-accessibility-quick-wins-you-can-implement-today':
    fiveAccessibilityQuickWinsYouCanImplementToday,
  'a-deep-dive-into-css-individual-transform-properties':
    aDeepDiveIntoCssIndividualTransformProperties,
  'accessible-web-apps-with-react-typescript-and-allyjs':
    accessibleWebAppsWithReactTypescriptAndAllyjs,
  'art-direction-with-gatsby-image-and-the-aspect-ratio-bug':
    artDirectionWithGatsbyImageAndTheAspectRatioBug,
  'avoiding-common-theming-pitfalls-with-react-and-styled-components':
    avoidingCommonThemingPitfallsWithReactAndStyledComponents,
  'building-custom-and-localized-error-messages-with-joi':
    buildingCustomAndLocalizedErrorMessagesWithJoi,
  'css-logical-properties-are-the-future-of-the-web-and-i18n':
    cssLogicalPropertiesAreTheFutureOfTheWebAndI18n,
  'deep-dive-into-my-new-website': deepDiveIntoMyNewWebsite,
  'easy-peasy-stores-with-public-and-private-actions':
    easyPeasyStoresWithPublicAndPrivateActions,
  'fluid-typography-with-css-clamp-is-my-new-favorite-thing':
    fluidTypographyWithCssClampIsMyNewFavoriteThing,
  'getting-dynamic-with-css-variables-and-media-queries':
    gettingDynamicWithCssVariablesAndMediaQueries,
  'improve-web-app-accessibility-with-react-focus-on':
    improveWebAppAccessibilityWithReactFocusOn,
  'keys-to-an-accessibility-mindset': keysToAnAccessibilityMindset,
  'linting-defensive-and-logical-css-with-stylelint-plugins':
    lintingDefensiveAndLogicalCssWithStylelintPlugins,
  'logical-css-with-styled-components-mixins':
    logicalCssWithStyledComponentsMixins,
  'manage-accessible-design-system-themes-with-css-color-contrast':
    manageAccessibleDesignSystemThemesWithCssColorContrast,
  'netlify-deploy-treating-warnings-as-errors':
    netlifyDeployTreatingWarningsAsErrors,
  'organicss-mixins-for-writing-logical-css':
    organicssMixinsForWritingLogicalCss,
  'refactoring-trust-debt-in-your-design-system-through-predictable-release-cycles':
    refactoringTrustDebtInYourDesignSystemThroughPredictableReleaseCycles,
  'rhubarb-css-mixins-for-writing-logical-css':
    rhubarbCssMixinsForWritingLogicalCss,
  'simplify-your-color-palette-with-css-color-mix':
    simplifyYourColorPaletteWithCssColorMix,
  'switching-it-up-with-htmls-latest-control':
    switchingItUpWithHtmlsLatestControl,
  'the-key-to-good-component-design-is-selfishness':
    theKeyToGoodComponentDesignIsSelfishness,
  'translating-placeholder-alt-and-title-text-with-react-intl':
    translatingPlaceholderAltAndTitleTextWithReactIntl,
  'what-ive-learned-validating-with-joi': whatIveLearnedValidatingWithJoi,
} satisfies Record<ArticleSlug, ArticleContent>;

/** An adult's average silent reading speed for non-fiction, in words a minute. */
export const WORDS_PER_MINUTE = 238;

interface TextOfOptions {
  text: ArticleText;
}

function textOf({ text }: TextOfOptions): string {
  return text
    .map((inline) => (inline.kind === 'link' ? inline.label : inline.text))
    .join('');
}

interface ProseOfOptions {
  block: ArticleBlock;
}

/** A block's readable words. Code, embeds and videos are looked at, not read. */
function proseOf({ block }: ProseOfOptions): string[] {
  switch (block.kind) {
    case 'code':
    case 'divider':
    case 'embed':
    case 'video':
      return [];
    case 'heading':
      return [block.text];
    case 'image':
      return [block.image]
        .flat()
        .flatMap((image) => (image.caption ? [image.caption] : []));
    case 'list':
      return block.items.flatMap((item) => [
        textOf({ text: item.text }),
        ...(item.children ? proseOf({ block: item.children }) : []),
      ]);
    case 'paragraph':
      return [textOf({ text: block.text })];
    case 'quote':
      return block.paragraphs.map((text) => textOf({ text }));
    case 'table':
      return [...block.head, ...block.rows.flat()].map((text) =>
        textOf({ text }),
      );
  }
}

export interface GetReadingMinutesOptions {
  body: ArticleBlock[];
}

/**
 * The minutes to read a body's prose at `WORDS_PER_MINUTE`, rounded up, so
 * even a short article reads as 1 minute.
 *
 * @returns Whole minutes, at least 1.
 */
export function getReadingMinutes({ body }: GetReadingMinutesOptions): number {
  const words = body
    .flatMap((block) => proseOf({ block }))
    .join(' ')
    .split(/\s+/)
    .filter((word) => word !== '').length;

  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

export interface GetArticleOptions {
  slug: ArticleSlug;
}

/**
 * One article, with its page's `href` and its reading time, which come from
 * its file alone.
 *
 * @returns The article.
 */
export function getArticle({ slug }: GetArticleOptions): ArticleEntry {
  const article = articlesBySlug[slug];

  return {
    ...article,
    href: `/writing/${slug}`,
    readingMinutes: getReadingMinutes({ body: article.body }),
  };
}

export interface GetArticlesOptions {
  /** The articles to show, in the order to show them. */
  slugs: readonly ArticleSlug[];
}

/**
 * Several articles, such as the ones Home features.
 *
 * @returns The articles, in the slugs' order.
 */
export function getArticles({ slugs }: GetArticlesOptions): ArticleEntry[] {
  return slugs.map((slug) => getArticle({ slug }));
}

/** Every slug, newest first, then by title, so the order never depends on the files. */
export const ARTICLE_SLUGS: readonly ArticleSlug[] = [
  ...Object.values(articlesBySlug),
]
  .sort(
    (first: ArticleContent, second: ArticleContent) =>
      second.date.localeCompare(first.date) ||
      first.title.localeCompare(second.title),
  )
  .map(({ slug }) => slug);

/** Every article, newest first: Writing's order. */
export const articles: ArticleEntry[] = getArticles({ slugs: ARTICLE_SLUGS });
