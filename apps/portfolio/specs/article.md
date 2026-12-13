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
| The sticky contents bar                                                                         | 574:48652, option 1                                                           |
| Behavior                                                                                        | 572:45379, "Implementation notes"                                             |
| Daniel's approval                                                                               | 2026-12-13, the design, and on the same day the highlighter and the mono font |

## Decisions

### Content and routes

- **D1 · Content.** The page and its Markdown twin both render the article's file, so they can't differ. The page's fixed copy, such as the talk band's heading, is `content/article-page.ts`, and the embeds' is `content/embeds.ts`, a file of its own because EmbedBlock runs in the browser. The twin reads both.
- **D2 · Routes.** `/writing/[slug]` is static, with `dynamicParams = false`, so an unknown slug is a 404. `page` and `books` are Writing's (writing D2), and a static segment wins over this one. Writing's D11 is resolved: its article links work.
- **D3 · One canonical URL.** `rel="canonical"` points to the publication when the article first ran in one, and to this page otherwise. `BlogPosting` structured data gives the title, author and date, the same canonical URL as `mainEntityOfPage`, and this page's own address as `url`.
- **D4 · An article shows only what it has.** Without a publication there's no "Read on" link. Without `keyPoints` there's no TL;DR, without a recording no talk band, and with fewer than three `h2`s no contents list and no bar (case-study D5).
- **D5 · New fields.** `keyPoints` is the TL;DR. A `quote` takes an `attribution`, a `video` a `description` and a `poster`, and a `table` a `label`. The last three are required, because each is what makes its block accessible.

### Layout

- **D6 · Text keeps the reading measure, blocks span the page.** Running text, headings and lists are at most `--dy-size-prose-inline-max`. Images, code, quotes, tables, videos and demos span the 1280px content column (Daniel, 2026-12-13). An image narrower than 1000px keeps its own width, because enlarging a screenshot that much blurs its text. A video does the same, by its poster's width, for the same reason.
- **D7 · The title is wider than the lede.** PageIntro gets `titleSize`: `fill` lets the `h1` use the whole main column, and `prose`, the default, keeps every other page as it is.
- **D8 · Stacked, everything shares one centered column.** Below PageAside's 61rem the intro is centered at the measure (speaking D19), so the body is too. Otherwise its text would start further left than the title.
- **D9 · The contents sit in the aside, or in a disclosure.** In the row it's a PageAside titled "On this page". Stacked, it's a closed Disclosure under the TL;DR, as drawn. Both are in the HTML and CSS shows one, so the other is out of the accessibility tree too, as in SiteHeader (home-shell D14). The aside never moves the article (Daniel, 2026-12-13): PageLayout's `isAsideOverflowing` keeps it from sizing the row, so a list longer than the intro runs down beside the first paragraphs. A full-width block that high would meet it, which no article has, with its TL;DR open or closed.
- **D10 · The aside scrolls away, then a bar takes over.** The blocks need the aside's column, so it isn't sticky (Daniel, 2026-12-13). Once it's out of view, including where a long one runs down beside the article (D9), a bar under the header names the current section and opens the same list, at every width, until the article ends. It's hidden, and out of the tab order, until then. It slides out from behind the header, and back with a fade, only when motion is welcome (Daniel, 2026-12-13).
- **D11 · The bar's list is `@dy/react`'s Popover.** It brings the top layer, Escape, light dismiss, focus return and a list that scrolls inside the viewport. Choosing a section closes it and scrolls the page there, or jumps under reduced motion (Daniel, 2026-12-13). The smooth scrolling is only on pages with a bar, and `data-scroll-behavior` on `<html>` has Next turn it off between pages. On a phone it fills the width less the gutter, as the site menu does (popover D4).
- **D12 · Nothing hides under the bar (2.4.11).** On a page with the bar, `scroll-padding-block-start` clears the header and the bar, so headings and focused elements stay visible. The bar's own button sits in that space, so its `scroll-margin` keeps focus from scrolling the page (3.2.1).

### Reading

- **D13 · Headings.** The title is the `h1`, and the file's headings keep their levels: `h2` in `s`, `h3` in `xs`, `h4` in `2xs`. Each gets a stable `id` from its text, and a repeated heading gets a number. The contents list has the `h2`s only.
- **D14 · The current section** is the last `h2` above the upper third of the viewport, or above where a linked heading lands when that's lower, as on a short or zoomed screen. It has `aria-current="true"`, a heavier weight and a bar, so color is never the only cue (A11Y-08). The bar is one element that slides between items, only when motion is welcome, and is drawn as a border in forced colors.
- **D15 · Highlighting is `shiki`, at build time (Daniel, 2026-12-13).** No highlighter JavaScript reaches the browser. It's behind one function, `highlightCode`, which turns code into lines of text and role, so replacing it changes one file. Our CSS colors each role from existing text tokens, as the frames do. The code's text is never altered.
- **D16 · Code is text.** `pre` and `code`, with `translate="no"` and ligatures off. Long lines scroll inside the block. The five code screenshots in the logical properties article become code (1.4.5). The annotated syntax diagrams stay images, with alt text that says everything they show.
- **D17 · A scrolling block is focusable only when it scrolls.** Code and tables share ScrollRegion, which adds `tabindex="0"`, `role="region"` and a name only while its content overflows, so a short block adds no tab stop.
- **D18 · Repeated controls have unique names.** "Copy" is named "Copy: TSX code 3", its place among the article's blocks (media-kit D8).
- **D19 · Two kinds of quote.** A line of the article's own, pulled out, is a paragraph in the decorated container: marking it as a quotation would be false. A quote with an `attribution` is a `figure` with a `blockquote` and a `figcaption`, in display/s, because those run long.
- **D20 · Videos never play by themselves.** Native controls, a poster, `preload="metadata"`, `playsInline`, no autoplay and no loop (2.2.2). They're silent, so the caption is followed by a text description of what happens (1.2.1).
- **D21 · Demos load on request.** CodePen and Vimeo load only after "Load the demo" or "Load the video", so nothing is requested, tracked or animated before that. Focus then moves to the `iframe`, which has the demo's title. The plain link out always stays.

### After the article

- **D22 · The talk band** promotes the newest past recording of `relatedTalk` in `events.ts`. One on-stage photo serves every talk (Daniel, 2026-12-13). It's decorative, with an empty alt, and hosted here, so the band makes no request to YouTube. It's cropped from its block end, where Daniel stands, which keeps the speaker in view on a wide screen (Daniel, 2026-12-13). It stays an `<img>` with `object-position`, not a CSS background, for its sizes, AVIF and lazy loading (home-sections D6).
- **D23 · Newer and Older** follow the archive's order. Each is one link, the button look and the title together, so its name says which article opens. The newest article has no Newer and the oldest no Older, and the other keeps its side.
- **D24 · Tools.** "Copy link" is a CopyButton of this page's URL, and "View as Markdown" a link to the twin. They follow the contents list, in the aside and under the disclosure. With no contents list they follow the TL;DR.
- **D25 · The twin** is in `/llms.txt` through the registry, as every page's is. It names the original, gives code its fence and language, gives a video its description and link, and renders a demo as its link.

## Patterns

### ArticleIntro

`article: ArticleEntry`. The first band: PageIntro with Breadcrumbs to Writing, ArticleMeta, the TL;DR in a Disclosure, closed on load as every TL;DR on the site is (Daniel, 2026-12-13), and the contents and tools, in the aside or under the TL;DR (D9, D24).

### ArticleMeta

`article: ArticleEntry`. The date in a `time`, the reading time, the tags as a list of Badges named "Topics", and "Read on {publication}". One wrapping row, or one column below a 37.5rem container.

### ArticleBody

`article: ArticleEntry` and `leadsSection: boolean`, which tells the next Section it starts with less space when no talk band sits between them. ContentsBar, and an `<article>` named by its title, holding every block in order (D6). ArticleBlock renders each one. `--dy-space-l` separates blocks, with `--dy-space-2xl` before an `h2` and an extra `--dy-space-m` before an `h3`, as drawn.

### RichText and RichList

`text: ArticleText`, and `list: ArticleList`. An article's running text and its lists: Prose's segments, plus inline code and strong text, and lists that nest or are numbered.

### TableOfContents

`currentId?: string`, `items: ContentsItem[]` and `onSelect?: () => void`. An `<ol>` of fragment links with the sliding indicator (D14). It works as plain links without JavaScript.

### Contents and ContentsBar

`items: ContentsItem[]`, and ContentsBar's `label: string`. The client islands that track the current section with `useCurrentSection`: the list in the aside or the disclosure, and the sticky bar with its Popover (D10, D11).

### CodeBlock

`code: string`, `label: string` and `language: CodeLanguage`. A `figure` with the language, a ghost CopyButton and the highlighted code in a ScrollRegion (D15 to D18). It knows nothing about articles: its languages are in `content/code-languages.ts`.

### ScrollRegion

`children: ReactNode` and `label: string` (D17).

### DataTable

`columns: ReactNode[]`, `label: string` and `rows: ReactNode[][]`. A real table: `th scope="col"` on top, and each row's first cell is its `th scope="row"`. Rows are striped, as decoration, and it scrolls in a ScrollRegion.

### Quote

`attribution?: string` and `children: ReactNode` (D19). The hero's angled edge and the doubled slant are `aria-hidden`. Beside the text from a 48rem container, above it below that. Its border shows in forced colors.

### VideoBlock

`caption: string`, `description: string`, `poster: StaticImageData` and `src: string` (D20).

### EmbedBlock

`href: string`, `provider: EmbedProvider` and `title: string` (D21). A raised card that becomes the `iframe`, with the link out under it.

### TalkFeature

`appearance: Appearance` and `talk: Talk`. The brand Section "Made it this far?": the talk's title, its event and date, "Watch on YouTube", and the photo cut to the hero's angle and bleeding off the edge (D22). The photo and the Section share one row of a page grid, so neither is positioned or has a `z-index`. Below a 54rem container, the band's full width, the photo is a straight block under the action.

### ArticlePager

`newer?: ArticleEntry` and `older?: ArticleEntry` (D23). A `<nav aria-label="More articles">` under the "Got a topic in mind?" Section's header. Below a 40rem container each title sits under its button.

### Changed

- **PageIntro:** `titleSize?: 'fill' | 'prose'` (D7).
- **Breadcrumbs:** `current` is optional. An article's title is right below it, so only "Writing" shows, as drawn.
- **CopyButton:** `variant?: 'ghost' | 'outlined'`, with `outlined` the default.

CodeBlock, ScrollRegion, DataTable and the rest are app patterns, with APIs that can be promoted to `@dy/react` after launch through their own `/spec` (Daniel, 2026-12-13).

## Content to confirm

| #   | What                                                                                                                                                                                         | Stand-in                                                |
| :-- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------ |
| C1  | Every article's TL;DR points. The selfish components article's were drafted with the design, and the other eleven's from their own text (2026-12-13).                                        | The drafts, until Daniel confirms them                  |
| C2  | Titles for the 16 CodePen demos that were "TBC". Where a recording shows the demo's own heading, that's the title. The rest are written from the paragraph around them.                      | Drafted                                                 |
| C3  | The trust debt article leaves zeroheight's six brand illustrations to zeroheight (Daniel, 2026-12-13). Fuller alt text for the four syntax diagrams, and descriptions for the eleven videos. | Drafted from the images and recordings                  |
| C4  | The logical properties article refers to a screenshot, `code-snippet-3.png`, that isn't in the repo. It showed `@supports not`.                                                              | Left out. The sentence before it still reads on its own |
| C5  | Four articles opened with Smashing Magazine's "QUICK SUMMARY ↬" paragraph and a rule, which repeat the lede.                                                                                 | Removed, as in the frames                               |
| C6  | The fluid typography article's "Update 21.3.21" was a quote.                                                                                                                                 | A paragraph, until UpdateNote has a design              |
| C7  | The on-stage photo is the 1400px duotone from Figma. A larger original would stay sharper on wide, dense screens.                                                                            | Figma's image                                           |

## Token gaps

1. **A monospace family.** There's no Figma variable, so the app self-hosts Atkinson Hyperlegible Mono (OFL) behind one property, `--portfolio-font-family-mono`, set in `styles/monoFont.ts`. Only pages with code download it (Daniel, 2026-12-13). A variable, `/sync-tokens` and `@dy/fonts` replace it.
2. **Syntax color roles.** CodeBlock borrows the brand, highlight, notice, subtle and default text colors.
3. **A display size between 32px and 72px** for long titles. The longest has 80 characters. The `h1` is `l` on every article for now.
4. **Raw lengths.** The containers' thresholds, the quote's and the photo's angle (18.2deg, the hero's) and the indicator's width are content-driven (home-shell D4).

## Accepted differences

- **Component sizes on a phone.** "Watch on YouTube" is Anchor's `l` and the pager's titles are Typography's `m` at every width, where the 390 frame draws them one step smaller. Code text is larger there too (Daniel, 2026-12-13).
- **Shared patterns' spacing:** the code header is 48px tall, not 44px, with a wider gap by Copy's icon. The space in the talk band, its description's color, the space under the pager and the footer are Section's and the site shell's, as on every page (Daniel, 2026-12-13).
- **The TL;DR is closed on load,** where the frames draw it open (Daniel, 2026-12-13).
- **Brand bands use Section's one centered brand mark,** where the 390 frame draws vertical stripes (Daniel, 2026-12-13).
- **The frames show part of the article.** They hold a sample of the real text, so the built page is longer, and its contents list has the same seven sections.
- **The call to action has no arrow** while it opens a `mailto:` (home-sections D5).
- **"On this page" is PageAside's own title size,** larger than drawn, as on every other page.
- **Code lines are 21px apart, not 24px.** No line height token gives 24px at this size.
- **On a phone the bar's list fills the width less the gutter,** instead of Figma's 337px, because it's the shared Popover (D11).

## Done when

- All twelve articles render at `/writing/<slug>` at 390 and 1440, the sample as its frames draw it within Accepted differences. An unknown slug is a 404.
- Every title link on Home and Writing opens its article.
- The contents mark the current section while scrolling. The bar shows only after the aside has left the view and before the article ends, and its list works with a keyboard, closing on Escape and on choosing a section.
- A heading reached through the contents, and any focused element, is visible below the header and the bar.
- No highlighter code is in the browser's JavaScript, and nothing is requested from CodePen, Vimeo or YouTube before it's asked for.
- Every code block's text is exactly the file's. No article has placeholder text, such as "TBC".
- Without JavaScript the article, its code, the contents and every link still work.
- `/writing/<slug>.md` renders every block, and all twelve twins are in `/llms.txt`.
- axe reports no violations on any article, and nothing overflows the page at 320px.
- The gates pass, with Vitest coverage for the content helpers, the highlighter, each new pattern and the twin.

## Open questions

None.
