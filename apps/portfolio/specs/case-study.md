---
page: Case study
route: /work/case-studies/posti
figmaNodes:
  desktop: 556:27043
  mobile: 556:27809
---

# Case study

## Purpose

One page per case study, `/work/case-studies/<slug>`: what it was, what Daniel did and what came of it, then the other case studies. One route and one set of patterns render all of them from each case study's own file (work D2). It sits in the shell [`home-shell.md`](home-shell.md) defines and renders the shared PageMain, PageIntro, PageAside and Section of [`speaking.md`](speaking.md) and [`home-shell.md`](home-shell.md), and Work's cards ([`work.md`](work.md)). Their decisions apply here unchanged unless this spec says otherwise.

## Sources

| What                       | Figma node                                                                 |
| :------------------------- | :------------------------------------------------------------------------- |
| Posti, desktop (1440)      | 556:27043                                                                  |
| Posti, mobile (390)        | 556:27809                                                                  |
| Outcomes, every case study | 566:37374 (OP Pohjola's "1 → 3"; the portfolio's is hidden, see D8)        |
| Disclosure                 | 548:48721, with `state=hover`                                              |
| Daniel's build request     | 2026-12-12, cited below: images, More case studies, breadcrumbs and asides |

## Decisions

- **D1 · Content.** Each case study's copy is its file's in `content/case-studies/` (work D2). The words every page shares, its sections' `id`s and titles and the facts' terms, are `caseStudyPage` in `case-study-page.ts`, which the page and its Markdown twin both read.
- **D2 · One static route.** `app/work/case-studies/[slug]/page.tsx` lists `CASE_STUDY_SLUGS` in `generateStaticParams` with `dynamicParams = false`, so every page is prerendered and any other slug is a 404. `generateMetadata` gives the title, "Posti case study", the summary as the description, and the Markdown alternate.
- **D3 · Layout.** CaseStudyBody is the first band: a main column beside "At a glance", in the shared `PageLayout` (D13). Text keeps the `--dy-size-prose-inline-max` measure and images span the column. Stacked, "At a glance" comes after the text and before Outcomes, in DOM order at every width (A11Y-06). The three text sections are `ContentSection`s, the region and header Media kit repeated. Then a brand `Section` for Outcomes (D8) and a default one for More case studies (D9).
- **D4 · Breadcrumbs.** An app pattern, since the writing pages will need it too (Daniel, 2026-12-12). It takes the eyebrow's place in PageIntro, through a `breadcrumbs` prop that excludes `eyebrow` (TS-08). It follows the APG's breadcrumb: `<nav aria-label="Breadcrumb">` with an ordered list, a link per ancestor and the current page as text with `aria-current="page"`. The separators are `aria-hidden`. The trail is Work / {organization}: there's no case studies page to link to. Its text and the `h1` sit exactly where they do under an eyebrow, so nothing moves between pages (Daniel, 2026-12-12).
- **D5 · Images are optional.** `page.hero` and `page.figures` are left out until there's an image, and the page and twin then render nothing in their place (Daniel, 2026-12-12). With one, `alt` and an imported `src` are required by the type and `caption` is optional. Figure keeps the image's own ratio. One figure spans the column, and several share it as a `grid` with a 24rem minimum. The hero loads eagerly and the rest lazily. It replaces work D2's `figure`, which was one image or an array.
- **D6 · The asides' content headings.** A term in an aside takes Figma's display/2xs and 24px (`--dy-space-l`) between rows, so it contrasts with its content and matches "What I talk about" (Daniel, 2026-12-12). One pattern, `DescriptionList`, owns both, and Profiles and "At a glance" render through it. It stays a `<dl>`, Figma's "Details (dl)". Heading renders only `h1` to `h6`, and a `<dt>` can't hold a heading, so the term owns the style with Heading's tokens, as PageIntro's lede does (about D11). Its color is `text/strong`, the topics' titles' own (Daniel, 2026-12-12). Materials has no content headings, so its links keep 16px.
- **D7 · Headings and landmarks.** The `h1` is the organization. The `h2`s are My role, The challenge, The approach, At a glance, Outcomes and More case studies, each naming its region. The cards' titles are `h3`s.
- **D8 · Outcomes.** A brand Section with the results' description and `Stats`, SpeakingStats renamed as Figma renamed it. `isStretched` gives equal columns that stack below 48rem, and `isInverse` gives labels that hold their contrast on the brand fill. A stat's `from` draws "1 → 3", read as "1 to 3". A case study with no `results`, such as the portfolio, has no band.
- **D9 · More case studies.** `getOtherCaseStudies({ slug, limit })` returns the ones after the current one in Work's order, wrapping to the start, up to 2. With three case studies that's both others. With more, the section stays one row, each page links to a different pair, and every case study is linked equally often. It isn't random: the result is the same on every build, so the pages stay static. `limit` is the one value to change for three. The cards are Work's, through the shared `CaseStudyList`. The description mentions "the one you’re reading", this site, only when its card is shown.
- **D10 · The Markdown twin.** Each case study has `/work/case-studies/<slug>.md`, registered from `caseStudies` in `markdown/pages.ts`, so a new file gets its twin and its `/llms.txt` line with no other change. It follows the page's order and headings, with every key point, and images and outcomes only when the page has them.
- **D11 · Key points.** The page's own Disclosure sits under the lede with no divider, so the divider moved from Disclosure to CaseStudyCard (work D6, amended). **The label is "TL;DR"** (Daniel, 2026-12-12), "Key points" before: it's closer to his voice and says the panel stands in for the page. It's one label, `labels.keyPoints`, on the page, on every card and in the Markdown twins, since the points are the same everywhere. The points are concise, about a line each, but keep enough context to show the impact (Daniel, 2026-12-12).
- **D12 · Bullets.** Every bulleted list is the existing `BulletList`: a `<ul>` with one class and no client code, so there's no second solution to keep in step.
- **D13 · One page layout.** Every page but Home puts its first band in `PageLayout` (Daniel, 2026-12-12). It owns the block padding, the query container, the columns, the stacking and the `--dy-space-2xl` between blocks, which About, Speaking, Media kit, Work and Accessibility each had a copy of. `asideSize` is PageAside's 20rem or 25rem and the container width it stacks below. `mainSize` follows one rule (Daniel, 2026-12-12): a page with content below its intro that spans the content column is `fill`, so its intro starts at that content's edge (Work, Media kit, Speaking, case studies), and a page that ends with its prose is `prose`, the measure centred with its aside (About, Accessibility). Stacked, the layout doesn't wrap: a wrapping column measured the stacked aside at its narrowest and reserved too much height. PageIntro holds the reading measure itself and takes what introduces the page further, such as its Prose, as `children` at its own `--dy-space-xl`.

## Patterns

### Breadcrumbs

`ancestors: { href, label }[]` and `current: string` (D4).

### CaseStudyBody

`caseStudy: CaseStudyEntry`. The first band (D3).

### CaseStudyList

`caseStudies: CaseStudyEntry[]`. Work's cards in an `ItemList` (D9).

### ContentSection

`children`, `description?`, `id` and `title`. A region in a main column, its header and content `--dy-space-l` apart (D3).

### DescriptionList

`items: { description: ReactNode; term: string }[]` (D6).

### Figure

`figure: { alt, caption?, src }`, `isEager?` and `sizes` (D5).

### PageLayout

`mainSize: 'fill' | 'prose'` and `children`, the main column. `aside: ReactNode`, one or more `PageAside`s, with their `asideSize: 's' | 'm'`, both or neither (D13).

### PageIntro (changed)

`breadcrumbs: ReactNode` in place of `intro.eyebrow` (D4), and `children?: ReactNode` after the lede (D13).

### Stats

`stats: { from?, label, value }[]`, `isInverse?` and `isStretched?` (D8).

## Content to confirm

| #   | What                                                                                                                                                                                                                                                              | Stand-in     |
| :-- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- |
| C1  | Retired 2026-12-12: OP Pohjola's team size and timeline are set.                                                                                                                                                                                                  | -            |
| C2  | The portfolio's page copy, drafted without a Figma frame. Daniel edited OP Pohjola's, 2026-12-12.                                                                                                                                                                 | Their files' |
| C3  | Retired 2026-12-12: the portfolio's `h1` is "Portfolio System", as its card's title is (work D12).                                                                                                                                                                | -            |
| C4  | Every figure. The heroes are Figma 569:29795 (Posti), 571:34165 (OP Pohjola) and 571:30088 (the portfolio), exported as sRGB. OP's laptop screen is a stand-in until there's a clean screenshot. OP's 571:34193 is for a light theme, later (Daniel, 2026-12-12). | None (D5)    |

## Token gaps

1. **Display/2xs outside a heading.** DescriptionList's term uses Heading's tokens until Typography has display sizes (D6).
2. **Raw thresholds.** `48rem` (Stats) and `24rem` (the figures' grid) are content-driven lengths (home-shell D4).

## Accepted differences

- **The TL;DR is closed on load,** where the 390 frame draws it open (Daniel, 2026-12-13).
- **Outcomes' decoration** is the brand mark every brand Section centers behind its content, as Open source does on Work, where the frames draw other slants (Daniel, 2026-12-13).
- **"At a glance"** is the shared PageAside with its own title size, as on About and Speaking, larger than drawn (Daniel, 2026-12-13).
- **Shared patterns** look as they do on the other pages: the cards' title size, the space inside a Section's end, and the footer's rule and stacked mark (accepted in work, speaking and home-shell D13).
- **The placeholders.** The frames draw dashed image placeholders. The page renders nothing without an image (D5).
- **Outcomes' description** is `text/strong`, SectionHeader's inverse appearance, where the frame draws `text/subtle`.
- **The cards' role and outcomes colors** differ from the frame as Work's do (accepted on Work, Daniel, 2026-12-11).

## Done when

- Every slug renders at 390 and 1440 as the frames draw it, within Accepted differences, and an unknown slug is a 404.
- Every page and twin is prerendered, and `/llms.txt` lists every twin.
- With no image there's no `<figure>`. With one, it renders with its alt and caption on the page and in the twin.
- axe reports no violations, and nothing overflows at 320px.
- Enter and Space toggle every disclosure, and hovering one shows its fill.

## Open questions

None.
