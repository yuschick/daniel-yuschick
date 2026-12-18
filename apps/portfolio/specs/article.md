---
page: Article
route: /writing/the-key-to-good-component-design-is-selfishness
figmaNodes:
  desktop: 572:43491
  mobile: 572:43687
---

# Article

## Purpose

One page per article, at `/writing/<slug>`: the whole piece, hosted here, with a link to wherever it first ran. Every article already has its own typed file (#251), and Writing already links here, so this page turns those files into something worth reading, then offers the talk the article belongs to, a way to pitch a topic, and the articles either side of it.

It sits in the shell [`home-shell.md`](home-shell.md) defines and renders the shared PageMain, PageLayout, PageIntro, PageAside, Breadcrumbs, Disclosure and Section of [`case-study.md`](case-study.md), [`speaking.md`](speaking.md) and [`writing.md`](writing.md). Their decisions apply here unchanged unless this spec says otherwise.

## Sources

| What                                                                                            | Figma node                                                                    |
| :---------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| Desktop (1440)                                                                                  | 572:43491                                                                     |
| Mobile (390)                                                                                    | 572:43687                                                                     |
| CodeBlock, VideoBlock, EmbedBlock, Quote, ArticleMeta, TableOfContents, ArticlePager, DataTable | 572:37787, "Patterns — Article", with their descriptions                      |
| Behavior                                                                                        | 572:45379, "Implementation notes"                                             |
| Daniel's approval                                                                               | 2026-12-13, the design, and on the same day the highlighter and the mono font |

## Decisions

### Content and routes

- **D1 · Content.** The page and its Markdown twin both render the article's file, so they can't differ. The page's fixed copy, such as the talk band's heading, is `content/article-page.ts`, and the embeds' is `content/embeds.ts`, a file of its own because EmbedBlock runs in the browser. The twin reads both.
- **D2 · Routes.** `/writing/[slug]` is static, with `dynamicParams = false`, so an unknown slug is a 404. `page` and `books` are Writing's (writing D2), and a static segment wins over this one. Writing's D11 is resolved: its article links work.
- **D3 · One canonical URL.** `rel="canonical"` points to the publication when the article first ran in one, and to this page otherwise. `BlogPosting` structured data gives the title, author and date, the same canonical URL as `mainEntityOfPage`, and this page's own address as `url`. An article with updates also has a `dateModified` (D33).
- **D4 · An article shows only what it has.** Without a publication there's no "Read on" link. Without `keyPoints` there's no TL;DR, without `updates` no Callout, without a recording no talk band, and with fewer than three `h2`s no contents list, and so no aside (case-study D5).
- **D5 · New fields.** `keyPoints` is the TL;DR. A `quote` takes an `attribution`, a `video` a `description` and a `poster`, and a `table` a `label`. The last three are required, because each is what makes its block accessible.

### Layout

- **D6 · Text keeps the reading measure, blocks span the column.** Running text, headings and lists are at most `--dy-size-prose-inline-max`. Images, code, quotes, tables, videos and demos span the article's column: the page less the aside and the gap, 912px at 1440 (Daniel, 2026-12-13). An article without an aside keeps the same column, so every article's blocks are one width. None of the twelve articles' code lines is wider than that. An image narrower than 1000px keeps its own width, because enlarging a screenshot blurs its text. A video does the same, by its poster's width, for the same reason.
- **D7 · The title is wider than the lede.** PageIntro gets `titleSize`: `fill` lets the `h1` use the whole main column, and `prose`, the default, keeps every other page as it is.
- **D8 · Stacked, everything shares one centered column.** Below PageAside's 61rem, PageLayout centers the intro and the article at the measure (speaking D19).
- **D9 · The contents are in the aside, or nowhere.** It's a PageAside titled "On this page", in a column of its own beside both the intro and the article, so it never covers or moves the article. PageLayout's `body` holds the article. The aside comes before the article in the HTML, so a keyboard reaches it first. Where it no longer fits, below 61rem, it's removed instead of becoming a second disclosure next to the TL;DR (Daniel, 2026-12-13). Nothing is lost but the shortcut: every heading it links to is still in the article.
- **D10 · The aside is sticky,** in view under the header until the end of the article's column (Daniel, 2026-12-13). On a screen too short for it, it scrolls by itself. It replaces a bar that appeared under the header: the bar needed scroll-driven animations, which not every browser has, and it couldn't hide while it held keyboard focus or an open list.
- **D11 · Choosing a section** scrolls the page there, or jumps under reduced motion (Daniel, 2026-12-13). The smooth scrolling is only on pages with a contents list, and `data-scroll-behavior` on `<html>` has Next turn it off between pages.
- **D12 · Nothing hides under the header (2.4.11).** The site's `scroll-padding-block-start` keeps headings and focused elements clear of it, here as on every page.

### Reading

- **D13 · Headings.** The title is the `h1` in `l`, however long it is: its size follows the viewport, not its length (Daniel, 2026-12-14). Then the file's headings keep their levels: `h2` in `s`, `h3` in `xs`, `h4` in `2xs`. Each gets a stable `id` from its text, and a repeated heading gets a number. The contents list has the `h2`s only.
- **D14 · The current section** is the last `h2` above the upper third of the viewport, or above where a linked heading lands when that's lower, as on a short or zoomed screen. It has `aria-current="true"`, a heavier weight and a bar, so color is never the only cue (A11Y-08). The bar is one element that slides between items, only when motion is welcome, and is drawn as a border in forced colors. The current link's start corners are square where it meets the bar, as Navigation.Item's are (Daniel, 2026-12-13).
- **D15 · Highlighting is `shiki`, at build time (Daniel, 2026-12-13).** No highlighter JavaScript reaches the browser. It's behind one function, `highlightCode`, which turns code into lines of text and role, so replacing it changes one file. Our CSS colors each role with its own `--dy-color-text-code-*` token, as the frames do. The code's text is never altered.
- **D16 · Code is text.** `pre` and `code`, with `translate="no"` and ligatures off. It's set in `--dy-font-family-code`, and every block has the same size, whatever its language or line length. Long lines scroll inside the block. The five code screenshots in the logical properties article become code (1.4.5). The annotated syntax diagrams stay images, with alt text that says everything they show.
- **D17 · A scrolling block is focusable only when it scrolls.** Code and tables share ScrollRegion, which adds `tabindex="0"`, `role="region"` and a name only while its content overflows, so a short block adds no tab stop.
- **D18 · Repeated controls have unique names.** "Copy" is named "Copy: TSX code 3", its place among the article's blocks (media-kit D8).
- **D19 · Two kinds of quote.** A line of the article's own, pulled out, is a paragraph in the decorated container: marking it as a quotation would be false. A quote with an `attribution` is a `figure` with a `blockquote` and a `figcaption`, in display/s, because those run long.
- **D20 · Videos never play by themselves.** Native controls, a poster (optimized like every other image, through `getImageProps`), `preload="metadata"`, `playsInline`, no autoplay and no loop (2.2.2). They're silent, so the caption is followed by a text description of what happens (1.2.1).
- **D21 · Demos load on request.** CodePen and Vimeo load only after "Load the demo" or "Load the video", so nothing is requested, tracked or animated before that. Focus then moves to the `iframe`, which has the demo's title. The plain link out always stays.

### After the article

- **D22 · The talk band** promotes the newest past recording of `relatedTalk` in `events.ts`. One on-stage photo serves every talk (Daniel, 2026-12-13). It's decorative, with an empty alt, and hosted here, so the band makes no request to YouTube. It's cropped from its block end, where Daniel stands, which keeps the speaker in view on a wide screen (Daniel, 2026-12-13). It stays an `<img>` with `object-position`, not a CSS background, for its sizes, AVIF and lazy loading (home-sections D6). It sits at the end of the article's column, beside the aside, with rounded corners, so it never grows past 912px (Daniel, 2026-12-13).
- **D23 · Newer and Older** follow the archive's order. Each is one link, the button look and the title together, so its name says which article opens. The newest article has no Newer and the oldest no Older, and the other keeps its side.
- **D24 · Tools.** "Copy link" is a CopyButton of this page's URL, and "View as Markdown" a link to the twin. They follow the contents list in the aside. Where there's no aside, they follow the TL;DR. Both sets are in the HTML and CSS shows one, so the other is out of the accessibility tree too, as in SiteHeader (home-shell D14).
- **D25 · The twin** is in `/llms.txt` through the registry, as every page's is. It names the original, gives code its fence and language, gives a video its description and link, and renders a demo as its link.

### Updates

An article stays as it was written. When a technical detail in it goes out of date, the new detail is added beside the old one (Daniel, 2026-12-14).

- **D26 · `updates` holds an article's whole history,** newest first, with one entry at most for each day. Everything about an update comes from it: the Callout, the notes, `dateModified` and the feed. An `ArticleUpdate` is one day's work, and each of its `changes` is one thing that changed:

  ```ts
  interface ArticleUpdate {
    changes: ArticleChange[];
    /** An ISO 8601 date: the day the update was published here. */
    date: string;
    /** Whether it's in the feed: a changed API or support status (D34). */
    isSignificant: boolean;
    /** One or two sentences, for the Callout and the feed. */
    summary: string;
  }

  interface ArticleChange {
    /** Code that works today, when there is some. */
    code?: { code: string; language: CodeLanguage };
    /** Unique in the article, for the note that shows it. */
    id: string;
    /** What was replaced in place, when something was (D31). */
    replaced?: { from: string; to: string };
    /** The pages that say so. Only a change Daniel made himself may have none. */
    sources: { href: string; label: string }[];
    /** What changed, a paragraph to an entry. */
    text: ArticleText[];
    /** What changed, in a few words. */
    title: string;
  }
  ```

- **D27 · The Callout shows the latest update only.** It's a Callout with `intent="notice"`, below the article's facts and above the TL;DR, so it comes before anything that may be out of date. Its title is "Updated 14 Dec 2026", with the date in a `time`, and its text is the update's `summary`. When the article first ran in a publication it adds "The original on Smashing Magazine doesn't have this update.", with that publication's name. It isn't a heading, a landmark or a live region.
- **D28 · A note comes before the passage it's about,** so nobody reads or copies the old detail first. It's a block of the body, `{ kind: 'note', changeId: string }`, which shows the change with that `id`. A test fails when a `changeId` matches no change, or two notes show the same one.
- **D29 · A note is a named group:** a `<div role="group">` labeled by its title. Inside is a Callout with `intent="notice"`, holding the title, the date, the text and the sources as links. The change's `code` follows the Callout as a CodeBlock, because Callout's colors aren't checked for code. When there's no code that does the same today, the text says so. The title isn't a heading, so the article's outline and contents stay its own.
- **D30 · One note for a passage.** A later update changes the block's `changeId`, and the change it replaced stays in `updates`. A detail the article repeats gets a note where it first appears, and another in each section whose code no longer works, because the contents link straight to a section.
- **D31 · The original's text never changes.** Only two things are replaced in place, each logged in `replaced`: a link's `href`, when its target is gone or has moved, and the `summary` and `keyPoints`, which this site wrote to describe the page and which would mislead if they stayed out of date. Every update checks the `summary` and each key point against what changed, so the TL;DR never contradicts the Callout above it (Daniel, 2026-12-14).
- **D32 · Notes are neutral.** They say what changed, when and who says so, with no opinion and no first person. When an update overtakes an article's main subject, that's a reason for a new article, which is Daniel's to write.
- **D33 · `dateModified` is calculated** from the newest update, so the two can't disagree. The sitemap's `lastmod` is the same date, or the published date for an article never updated (2026-12-18). The article keeps its published date, its place in the archive and its canonical URL (D3).
- **D34 · A significant update is its own item in the feed,** because readers don't show an item again when only its content changes. Its title is "Updated: " and the article's title, its `link` the article's page, its `pubDate` the update's date and its `description` the update's `summary`. Its `guid` is the page's URL with `#updated-2026-12-14`, marked `isPermaLink="false"`. The article's first item doesn't change, and the feed stays newest first.
- **D35 · The twin** has the Callout as a paragraph in the same place, and each note as a blockquote that starts with its title and date, then its text and sources. Its code is a fence after the blockquote.

## Patterns

### ArticleLayout

`article: ArticleEntry` and `children?: ReactNode`, what follows the article in its column, such as its talk. The intro and the article in a PageLayout, beside the sticky aside with the contents and the tools (D9, D10, D24).

### ArticleIntro

`article: ArticleEntry` and `children?: ReactNode`, what follows the TL;DR. PageIntro with Breadcrumbs to Writing, ArticleMeta, UpdateCallout when the article has updates, and the TL;DR in a Disclosure, closed on load as every TL;DR on the site is (Daniel, 2026-12-13).

### ArticleMeta

`article: ArticleEntry`. The date in a `time`, the reading time, the tags as a list of Badges named "Topics", and "Read on {publication}". One wrapping row, or one column below a 37.5rem container.

### ArticleBody

`article: ArticleEntry` and `children?: ReactNode`. An `<article>` named by its title, holding every block in order (D6), then what follows it. ArticleBlock renders each block. `--dy-space-l` separates them, with `--dy-space-2xl` before an `h2` and an extra `--dy-space-m` before an `h3`, as drawn.

### UpdateCallout

`publication?: ArticlePublication` and `update: ArticleUpdate` (D27). It keeps the reading measure.

### ArticleNote

`change: ArticleChange`, `codeAriaLabel: string` and `date: string`, its update's (D29). The Callout keeps the reading measure and the code spans the column (D6). `--dy-space-m` separates them. The code's Copy button is counted with the article's other code, in reading order (D18): `placeBlocks` counts it, and ArticleBlock passes the name as `codeAriaLabel`, as it passes CodeBlock its `aria-label`. A change without code takes no `codeAriaLabel`, and one with code must have it, so its code can't be dropped (TS-08). (Amended in the build: `change` and `date` alone can't give the count D18 asks for, CodeBlock's `aria-label` is the precedent, and PROP-07 names a plain-text, non-visual `aria-label` `[base]AriaLabel`.)

### RichText and RichList

`text: ArticleText`, and `list: ArticleList`. An article's running text and its lists: Prose's segments, plus inline code and strong text, and lists that nest or are numbered.

### TableOfContents

`currentId?: string` and `items: ContentsItem[]`. An `<ol>` of fragment links with the sliding indicator (D14). It works as plain links without JavaScript.

### Contents

`items: ContentsItem[]`. The client island that marks the current section in the aside's list, with `useCurrentSection` (D14).

### CodeBlock, ScrollRegion, Table and Blockquote

Promoted to `@dy/react` in #321, so their APIs are in their own specs: [`code-block`](../../../packages/react/specs/code-block/code-block.md), [`scroll-region`](../../../packages/react/specs/scroll-region/scroll-region.md), [`table`](../../../packages/react/specs/table/table.md) and [`blockquote`](../../../packages/react/specs/blockquote/blockquote.md). ArticleBlock names each code block with CodeBlock's `aria-label`, passes it `languageText` from `content/code-languages.ts`, and highlights it with `utils/highlightCode` (D15 to D18). An article's table is the app's ArticleTable, built on Table (D17). A quote is Blockquote (D19). (Amended in the build, from #321's promotions: these were app patterns here before.)

### VideoBlock

`caption: string`, `description: string`, `poster: StaticImageData` and `src: string` (D20).

### EmbedBlock

`href: string`, `provider: EmbedProvider` and `title: string` (D21). A raised card that becomes the `iframe`, with the link out under it.

### TalkFeature

`appearance: Appearance` and `talk: Talk`. The brand Section "Made it this far?": the talk's title, its event and date, "Watch on YouTube", and the photo cut to the hero's angle and bleeding off the panel's edge (D22). The photo and the Section share one row of a page grid, so neither is positioned or has a `z-index`. Below a 48rem container the photo is a straight block under the action.

### ArticlePager

`newer?: ArticleEntry` and `older?: ArticleEntry` (D23). A `<nav aria-label="More articles">` under the "Got a topic in mind?" Section's header. Below a 40rem container each title sits under its button.

### Changed

- **PageIntro:** `titleSize?: 'fill' | 'prose'` (D7).
- **PageLayout:** `body?: ReactNode`, what the page goes on with beside its aside, and `leadsSection?: boolean`, which tells the next Section to start with less space (D9, home-shell D13).
- **PageAside:** with `isSticky`, one taller than the screen scrolls by itself (D10).
- **Breadcrumbs:** `current` is optional. An article's title is right below it, so only "Writing" shows, as drawn.
- **CopyButton:** `variant?: 'ghost' | 'outlined'`, with `outlined` the default.

The rest are app patterns, with APIs that can be promoted to `@dy/react` after launch through their own `/spec` (Daniel, 2026-12-13). CodeBlock, ScrollRegion, Table and Blockquote already have been (#321).

## Content to confirm

| #   | What                                                                                                                                                                                         | Stand-in                                                                                                                         |
| :-- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------- |
| C1  | Every article's TL;DR points. The selfish components article's were drafted with the design, and the other eleven's from their own text (2026-12-13).                                        | The drafts, until Daniel confirms them                                                                                           |
| C2  | Titles for the 16 CodePen demos that were "TBC". Where a recording shows the demo's own heading, that's the title. The rest are written from the paragraph around them.                      | Drafted                                                                                                                          |
| C3  | The trust debt article leaves zeroheight's six brand illustrations to zeroheight (Daniel, 2026-12-13). Fuller alt text for the four syntax diagrams, and descriptions for the eleven videos. | Drafted from the images and recordings                                                                                           |
| C4  | The logical properties article refers to a screenshot, `code-snippet-3.png`, that isn't in the repo. It showed `@supports not`.                                                              | Left out. The sentence before it still reads on its own                                                                          |
| C5  | Four articles opened with Smashing Magazine's "QUICK SUMMARY ↬" paragraph and a rule, which repeat the lede.                                                                                 | Removed, as in the frames                                                                                                        |
| C6  | The fluid typography article's "Update 21.3.21" was a quote.                                                                                                                                 | A note (D28), in its own words, for an update dated 2021-03-21 that isn't significant. It has no source, because Daniel wrote it |
| C7  | The on-stage photo is the 1400px duotone from Figma. A larger original would stay sharper on wide, dense screens.                                                                            | Figma's image                                                                                                                    |

## Token gaps

1. **Syntax color roles.** Closed on 2026-12-14: CodeBlock uses the `--dy-color-text-code-*` tokens.
2. **Raw lengths.** The containers' thresholds, the quote's and the photo's angle (18.2deg, the hero's) and the indicator's width are content-driven (home-shell D4).

## Accepted differences

The frames were aligned with the build on 2026-12-13: the sticky aside, the 912px column, the talk panel, and no contents on a phone.

- **Component sizes on a phone.** "Watch on YouTube" is Anchor's `l` and the pager's titles are Typography's `m` at every width, where the 390 frame draws them one step smaller (Daniel, 2026-12-13).
- **Shared patterns' spacing:** the code header is 48px tall, not 44px, with a wider gap by Copy's icon. The space in the talk band, its description's color, the space under the pager and the footer are Section's and the site shell's, as on every page (Daniel, 2026-12-13).
- **The TL;DR is closed on load,** where the frames draw it open (Daniel, 2026-12-13).
- **Brand bands use Section's one centered brand mark,** where the 390 frame draws vertical stripes (Daniel, 2026-12-13).
- **The frames show no update.** They were drawn before Callout existed. UpdateCallout and ArticleNote take their look from Callout's own frame (598:99781) and their place from D27 to D29.
- **The frames show part of the article.** They hold a sample of the real text, so the built page is longer, and its contents list has the same seven sections.
- **"Commission an article" has a trailing arrow,** where the frames draw none. #321 gave SectionHeader's filled action the arrow on every page, so it's the shared shell's, not this page's (Daniel, 2026-12-14).

## Done when

- All twelve articles render at `/writing/<slug>` at 390 and 1440, the sample as its frames draw it within Accepted differences. An unknown slug is a 404.
- Every title link on Home and Writing opens its article.
- The contents mark the current section while scrolling, stay in view beside the article without covering it, and are gone where the aside doesn't fit.
- A heading reached through the contents, and any focused element, is visible below the header.
- No highlighter code is in the browser's JavaScript, and nothing is requested from CodePen, Vimeo or YouTube before it's asked for.
- Every code block's text is exactly the file's. No article has placeholder text, such as "TBC".
- Without JavaScript the article, its code, the contents and every link still work.
- `/writing/<slug>.md` renders every block, and all twelve twins are in `/llms.txt`.
- axe reports no violations on any article, and nothing overflows the page at 320px.
- The fluid typography article shows its 2021 update as a Callout and a note, on the page and in the twin. The other eleven look as they did, and have no `dateModified`.
- Tests with a sample article cover the rest of D26 to D35: several updates, a replaced note, a note with code and one without, an article without a publication, and a feed with and without a significant update.
- The feed is valid RSS 2.0, and has the same twelve items as before until an update is significant.
- The gates pass, with Vitest coverage for the content helpers, the highlighter, each new pattern and the twin.

## Open questions

None.
