---
page: Writing
route: /writing
figmaNodes:
  desktop: 560:33430
  mobile: 560:35026
---

# Writing

## Purpose

Daniel's writing in one hub with two views: a paged archive of every article at `/writing`, and his horror fiction at `/writing/books`. Both sit under one intro and one sub-navigation. The content is already in the repo, one file per article and per book (#251), so this page only lists it.

It sits in the shell [`home-shell.md`](home-shell.md) defines and renders the shared PageMain, PageIntro, PageLayout, Prose, Section and LogoWall of [`speaking.md`](speaking.md), [`case-study.md`](case-study.md) and [`home-sections.md`](home-sections.md). Their decisions apply here unchanged unless this spec says otherwise.

The article pages (`/writing/<slug>`) and book pages (`/writing/books/<slug>`) aren't part of this spec. [`article.md`](article.md) is the article pages'.

## Sources

| What                                 | Figma node                                                                                            |
| :----------------------------------- | :---------------------------------------------------------------------------------------------------- |
| Articles, desktop (1440)             | 560:33430                                                                                             |
| Articles, mobile (390)               | 560:35026                                                                                             |
| Books, desktop (1440)                | 560:34250                                                                                             |
| Books, mobile (390)                  | 560:35731                                                                                             |
| ArticleRow, BookFeature, Pagination  | 560:31344, 560:31451, 560:31517, in "Patterns — Writing", with their descriptions' notes              |
| Daniel's request and the chosen pass | 2026-12-11 (pass B, the sub-navigation) and 2026-12-12 (app-level patterns now, promotion afterwards) |

## Decisions

- **D1 · Content.** `content/writing.ts` holds the page's own copy: the intro, the sub-navigation, both sections' headers and the link labels. The articles and books come from their registries. The page and its Markdown twins read the same modules (home-sections D1). The article count in the description is derived, never typed.
- **D2 · Routes.** `/writing` is the archive's first page, `/writing/page/<n>` each later one and `/writing/books` the books. All are static: `generateStaticParams` lists the pages from 2, and `dynamicParams = false` makes any other number, `1` included, a 404, so no page has two URLs. Paths, not Figma's alternative `?page=2`, because reading a query would make the route dynamic. Neither `page` nor `books` can be an article's slug.
- **D3 · The sub-navigation is links, not tabs.** Articles and Books are pages with their own URLs, as Figma annotates them, so they're `@dy/react`'s Navigation, with `aria-current`, in `<nav aria-label="Writing">`. The ARIA tabs pattern is for panels within one page: it would replace link behavior with arrow keys and lose the shareable URLs. So this page needs no Tabs component at either level.
- **D4 · Only one item is current.** Navigation marks an item whose path is an ancestor of the current one (navigation D13). Articles lives at `/writing`, an ancestor of `/writing/books`, so both items would be current there. On the books view, WritingNavigation renders the Articles item through an `as` adapter that drops `aria-current`. On `/writing/page/2` Articles stays `aria-current="true"`, which is right. An exact-match option on Navigation.Item would replace the adapter, through `/spec navigation`.
- **D5 · Pagination is an app pattern.** It has one consumer, and Figma's note says to promote it when a second appears (Daniel, 2026-12-12). It knows nothing about articles: it takes a page, a count, a name and a function from page to `href`, so promoting it moves a folder. It's links only, so it works without JavaScript.
- **D6 · Six articles a page, newest first,** as the frames show: two pages of the twelve.
- **D7 · Paging lands on the list.** Pagination links end in `#articles`, the section's `h2`, so nobody scrolls past the intro again. Next scrolls to a fragment but leaves focus alone, and the clicked link is gone, so the hub's layout moves focus to the fragment's target, an `h2` with `tabIndex={-1}`. Each page's title says which it is: "Writing, page 2".
- **D8 · One layout for both views.** PageMain, the intro and the sub-navigation are a shared Next layout in a route group, `app/writing/(hub)`, which the article pages won't inherit. Switching views replaces only the section below the sub-navigation, so the clicked link keeps focus and the page doesn't jump: the view links leave the scroll position alone. Any other link to Writing lands at the top of the page. Next scrolls to the part that changed, the section below the sub-navigation, so each view starts with ViewTop, an empty element at the top of PageMain (Daniel, 2026-12-13).
- **D9 · The article's title is its link.** One link per destination, with no separate "Read article" (Figma). The `h3` sits inside the link, because Heading's `children` is a string (heading D4). Its underline shows on hover only: at rest it's transparent, so it still shows in forced colors (Daniel, 2026-12-12). "Read on {publication}" repeats, so its name adds the title (home-sections D5). An article first published here has no publication, and shows neither the eyebrow nor that link.
- **D10 · The meta line comes first in the DOM,** at every width: date and reading time, then the publication. Wide, it's the start column. Stacked, it's above the publication, because one DOM order can't match both (A11Y-06).
- **D11 · Article links open the article pages** that [`article.md`](article.md) specifies. Until they were built, the links were 404s, as Work's were (work D3).
- **D12 · Headings.** The `h1` is "Words of systems and fiction". Each view has one `h2`, "Articles" or "Horror fiction", and each article or book is an `h3`. BookFeature's note asks for an `h2` per book, but the frames put the books under "Horror fiction" (A11Y-13).
- **D13 · All three books show,** With The Devil I Rest included (Daniel, 2026-12-12), in `BOOK_SLUGS`' order: published first, then by how far along they are.
- **D14 · A book shows only what it has.** No store link means no button. A hook that repeats in the synopsis shows once, above it. A book without a cover keeps Figma's dashed "Cover coming soon" frame, `aria-hidden`, because the cover is half of the layout. It's the exception to case-study D5.
- **D15 · Published in** shows all four publications, LogRocket included, though Home's wall hides it (Daniel, 2026-12-12). So every logo lives once in `content/logos.ts`, and each wall picks its own.
- **D16 · The Markdown twins.** `/writing.md` lists every article, unpaged, since a twin has nothing to page. `/writing/books.md` lists the books in full. Both are in `/llms.txt` through the registry, and every archive page points to `/writing.md`.
- **D17 · Shared page layout (Daniel, 2026-12-12).** Every page but Home is built from the same PageMain, PageLayout, PageIntro and Section, and nothing about their layout is copied into a page. Two copies are removed: the call to action Work, Speaking and Writing each styled is now one `PageAction`, whose width PageLayout decides, and the space above a page's first section is one property, `--page-space-section`, in `base.css`. Neither changes how any page looks.
- **D18 · Articles have tags (Daniel, 2026-12-12).** Each article's file lists at least one of five high-level tags: accessibility, CSS, design systems, HTML and React. The row and the twin show them. The section's description is built from them, "12 articles on accessibility, CSS, design systems, HTML and React", each tag once and always in that order. The row shows them as Badges (Daniel, 2026-12-12), under the meta column, or after the summary when stacked (Daniel, 2026-12-13). They're static, not links, until there's a page to filter.
- **D19 · Rules go between items, not under the header (Daniel, 2026-12-12).** The first article and the first book have no rule and no space above it. "Horror fiction" has no description.
- **D20 · Book covers are flat, and span the card on a phone (Daniel, 2026-12-12).** No shadow, since the shadow isn't settled in the tokens. Stacked, the cover and each store link are as wide as the card's content.

## Patterns

### WritingIntro

`intro: WritingContent['intro']` and `publishedIn: WritingContent['publishedIn']`. The first band in `PageLayout mainSize="fill"`: PageIntro, Prose, the call to action in PageAction (D17), then the "Published in" label over a small LogoWall.

### PageAction

`action: SiteLink`. A page's one call to action: its own width, or the column's full width once the layout stacks or is narrower than the measure (D17).

### WritingNavigation

`articles: SiteLink`, `books: SiteLink` and `label: string`. A client island that reads the path (D3, D4) and moves focus after paging (D7). Its links are props, so no article's text reaches the browser as JavaScript. Its bar has a `border/subtle` rule at its end. It starts as far below the intro as any first section does, and the section after it starts `--dy-space-layout-section-block` below it.

### ArticleArchive

`page: number`. The Articles Section: an `<ol>` of ArticleRows, then Pagination. `/writing` and `/writing/page/<n>` both render it (D2).

### ArticleRow

`article: ArticleEntry`. An `<li>` holding an `<article>` named by its `h3`. From a 40rem container, a 10rem meta column beside text of at most 47.5rem, `--dy-space-2xl` apart. The tags sit under the meta and the original's link under the text, and neither column moves the other (D18). Below that, one column: meta, text, tags, link. The link is inline in its own block, so focusing it moves nothing. Rows have a rule between them (D19) and `--dy-space-xl` block padding.

### Pagination

`currentPage: number`, `getHref: (options: { page: number }) => string`, `label: string`, `newerLabel: string`, `olderLabel: string` and `pageCount: number`. A `<nav>` with the Newer link, the pages and the Older link. The current page is a link with `aria-current="page"`. A missing Newer or Older keeps its slot, so the pages stay centered. Each page link is named "Page {n}". Below a 30rem container the numbers become "Page 1 of 2". With one page it renders nothing.

### Badge

`children: string`. A static label on a filled `surface/raised` pill, with no border outside forced colors, so it doesn't read as a Button. It has one look, the neutral intent. The other intents wait for a use. It's an app pattern until `/spec badge` promotes it.

### BookFeature

`book: BookEntry`. An `<li>` holding an `<article>` named by its `h3`. From a 32rem container, a cover of at most 20rem or 35% beside details of at most 40rem, open, with a rule between books. Below that, a raised card with the cover above the details (D20). The facts are a `<dl>`: published, pages and formats for a published book, status and genre for the rest.

### LogoWall (changed)

`size?: 'm' | 's'`. `m`, the default, is Good company's wall, unchanged. `s` is 1.5rem high, `text/subtle`, and starts at the content's edge, centered below a 37.5rem container.

### Section and SectionHeader (changed)

`isFocusTarget?: boolean` gives the `h2` `tabIndex={-1}`, so a script or fragment can focus it (D7).

## Content to confirm

| #   | What                                                                                                | Stand-in |
| :-- | :-------------------------------------------------------------------------------------------------- | :------- |
| C1  | Retired 2026-12-12: LogRocket shows here (D15).                                                     | -        |
| C2  | Retired 2026-12-12: With The Devil I Rest shows (D13).                                              | -        |
| C3  | Retired 2026-12-12: The Mines links to amazon.com. No link is chosen by detected location (Daniel). | -        |
| C4  | Retired 2026-12-13: the lede's "zeroheight" is lowercase on every frame.                            | -        |

## Token gaps

1. **Raw lengths.** The containers' thresholds (30rem, 32rem, 37.5rem, 40rem) and the columns (10rem, 20rem, 35%, 40rem, 47.5rem) are content-driven (home-shell D4).
2. **The placeholder's dash.** CSS can't set a dashed border's pattern, so it's the browser's, not Figma's 6px.

## Accepted differences

None left. The frames were aligned with the build on 2026-12-13: Badge (572:37245), the shared footer's rule and its stacked logo on a phone, the space around the sub-navigation and below the pagination, the phone's type sizes, and the link arrows' stroke, which Icon scales with its size (icon/D5). The call to action has its arrow again, now that it goes to `/contact?subject=writing` (contact D8).

## For the design system later

- **Anchor's inline form changes size on focus inside a flex or grid layout.** Its block padding, which gives it a 24px target, drops to 0 on focus (anchor D10). In running text that takes no space, but a flex or grid item's padding does, so its container shrinks by 8px. ArticleRow and Home's ArticleCard wrap the link in a block to avoid it. When patterns start moving into `@dy/react`, fix it in Anchor, through its spec, and remove both wrappers (Daniel, 2026-12-13). **Fixed (2026-12-14):** a negative block margin takes the padding back (anchor D10), so ArticleCard and ArticleMeta no longer wrap their links. ArticleRow's wrapper only holds its grid area.

## Done when

- `/writing`, `/writing/page/2` and `/writing/books` render at 390 and 1440 as the frames draw them, within Accepted differences, and `/writing/page/1` and `/writing/page/3` are 404s.
- Exactly one sub-navigation item is current on each, and the header's Writing item is current on all three.
- Older and Newer move focus to the "Articles" heading, visible below the sticky header. Switching views keeps focus on the clicked link.
- All of it works without JavaScript.
- `/writing.md` lists every article and `/writing/books.md` every shown book, both in `/llms.txt`.
- axe reports no violations on any of the three, and nothing overflows at 320px.
- The gates pass, with Vitest coverage for the paging helpers, Pagination, ArticleRow, BookFeature, WritingNavigation and both twins.

## Open questions

None.
