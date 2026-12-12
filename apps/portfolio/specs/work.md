---
page: Work
route: /work
figmaNodes:
  desktop: 553:20812
  mobile: 553:21839
---

# Work

## Purpose

The Work hub: what Daniel does, in an intro with one call to action, then the systems he's led as case study cards, each with its key points in a disclosure, then his open-source plugins. It sits in the shell [`home-shell.md`](home-shell.md) defines, follows the content and Markdown conventions of [`home-sections.md`](home-sections.md), and renders the shared PageMain and PageIntro of [`speaking.md`](speaking.md) and Home's Section, ItemList, CaseStudyCard and PluginCard. Their decisions (home-shell D1 to D17, home-sections D1 to D12, about D1 to D16, speaking D1 to D20, media-kit D1 to D18) apply here unchanged unless this spec says otherwise.

It's the first hub of the site's hub and collection model (Daniel, 2026-12-10): a hub previews each of its collections, a collection page later holds the full list, and an item lives at `/<section>/<collection>/<slug>`. So the case studies move to `/work/case-studies/<slug>`, and Home's and About's links to them change with this build (D3). The collection page and the case study pages aren't part of this spec.

It adds one app pattern, Disclosure, on native `<details>` and `<summary>`. It stays in `apps/portfolio` for now and can move to `@dy/react` through `/spec` once its needs are known (Daniel, 2026-12-10; D6).

## Sources

| What                               | Figma node                                                                                                                                               |
| :--------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Work, desktop (1440)               | 553:20812                                                                                                                                                |
| Work, mobile (390)                 | 553:21839                                                                                                                                                |
| Disclosure (`open=false\|true`)    | 548:48721, in "Patterns — Sections"                                                                                                                      |
| CaseStudyCard                      | 516:10875, with its exposed "Key points (Disclosure)"                                                                                                    |
| PageMain                           | 536:25890                                                                                                                                                |
| Section, SectionHeader, PluginCard | Home's (home-shell, home-sections)                                                                                                                       |
| Daniel's annotations on the frames | The layer names: each link's href and `aria-label`, and each summary's `aria-label`, except the third card's names, where its visible heading wins (D12) |
| Key points source copy             | Daniel's portfolio deck (Canva DAHbvOMV7S8), Work pages: Posti and OP Pohjola                                                                            |

As in the other page specs, SiteHeader's current item in a frame is derived from the URL in code (home-shell D9). Every string below is Figma's, verbatim, except the stand-ins in Content to confirm.

## Decisions

- **D1 · One content source, two renderings.** Everything the page shows comes from `apps/portfolio/content/work.ts`, a typed module like `media-kit.ts` (media-kit D1), which the page and its Markdown twin (D10) both read. It exports one `work` object, `satisfies WorkContent`:

  ```ts
  export interface WorkContent {
    caseStudies: HomeSection & { caseStudies: CaseStudyEntry[] };
    intro: PageIntroContent & { body: ProseParagraph[]; cta: SiteLink };
    openSource: HomeSection & { plugins: Plugin[] };
  }
  ```

  `HomeSection` is `home.ts`'s section header type, `PageIntroContent` PageIntro's (speaking D9), `ProseParagraph` Prose's (about D2), `SiteLink` `site.ts`'s, `CaseStudyEntry` the case studies' own (D2), and `Plugin` PluginCard's (home-sections D2). The plugins are Home's, read from `sections['open-source'].plugins`, so they have one source; only the section's title differs (D8). The page's `<title>` reads the registry's title, "Work" (D10).

- **D2 · Each case study is one file (amended 2026-12-11).** Every case study is the single source for every place it appears: Home's and Work's cards, About's bio links, the Markdown twins and its own page (Daniel, 2026-12-11: "imperative that these are centralized"). It reverses the earlier D2, where Home kept its own teasers. **Amended by case-study D5 (Daniel, 2026-12-12):** `hero` is optional, and `figure` became an optional `figures` array, each with an imported `src` and an optional caption.
  - **Files:** `apps/portfolio/content/case-studies/`: one typed module per case study, named by its slug (`posti.ts`, `op-pohjola.ts`, `portfolio.ts`), each `satisfies CaseStudyContent`; their types in `case-study.types.ts`; and the registry `case-studies.ts`, exported through `index.ts`. A `CaseStudyContent` is CaseStudyCard's `CaseStudy` without its `href`, plus `slug`, `keyPoints` (D7) and `page`, everything its own page shows: the lede, the hero (one image) and `figure` (one image on its own, or an array rendered together as a group; Daniel, 2026-12-11), each `{ alt, caption, src }`, the role's intro and responsibilities, the challenge and approach as `ProseParagraph[]`, the "At a glance" facts (team, timeline, platforms, technologies) and the "Outcomes" band (description, stats and an optional quote), from Figma's draft 556:27043.
  - **Registry:** `caseStudiesBySlug` `satisfies Record<CaseStudySlug, CaseStudyContent>`, so a slug without a file fails to compile. `getCaseStudy({ slug })` returns a `CaseStudyEntry`, the content plus `href: /work/case-studies/${slug}`, so no page can link a case study anywhere else (D3). `CASE_STUDY_SLUGS` holds Work's order, and `caseStudies` every entry in it. `getCaseStudies({ slugs })` returns the given ones in the given order.
  - **Readers:** `work.ts` takes `caseStudies`; `home.ts` takes `getCaseStudies({ slugs: ['posti', 'op-pohjola'] })`; `about.ts`'s two bio links take each case study's `href` and `organization`. Home now shows Work's OP Pohjola summary and outcomes (Daniel, 2026-12-11), so Home's frame needs the same copy in Figma.
  - **Rendering:** the modules are plain data read only by server components and the Markdown routes, so every page stays statically rendered and ships none of it as client JavaScript. The case study pages can build from `CASE_STUDY_SLUGS` with `generateStaticParams`.
  - **Tests:** `content/case-studies/case-studies.test.ts` checks each file's slug and `href`, the order, and that every case study has key points and its page's content. `content/work.test.ts` checks that Work lists every case study, that Home's are among them, and that every About bio link under `/work/` is one of their `href`s.
- **D3 · Case study URLs: `/work/case-studies/<slug>`.** The approved hub and collection model, with a plural collection name (Daniel, 2026-12-10). The cards link to `/work/case-studies/posti`, `/work/case-studies/op-pohjola` and `/work/case-studies/portfolio`, Figma's annotations. They're site links, coded now and 404 until the pages exist (about D3); Daniel approved changing Home's links with this model, knowing they 404 until the case study pages are built (2026-12-10). This build changes the same links on other pages, and amends their specs to match:
  - `home.ts`: `sections['selected-work'].caseStudies`' two `href`s, `/work/posti` → `/work/case-studies/posti` and `/work/op-pohjola` → `/work/case-studies/op-pohjola`. Their copy is the case studies' own (D2, amended). `home-sections.md`: the CaseStudyCard **Items** line gets the same two URLs, and D9's **Route** example becomes `/work/case-studies/posti.md`, key `work/case-studies/posti`, segments `['work', 'case-studies', 'posti']`.
  - `about.ts`: the second bio paragraph's two link segments, the same two URL changes, their labels ("OP Pohjola", "Posti") unchanged. They read each case study's `href` and `organization` (D2, amended). `about.md`: D3's **Site links** entries "OP Pohjola → `/work/op-pohjola`, Posti → `/work/posti`" and the second bio paragraph under Content get the same two URLs, and nothing else changes.
- **D4 · Layout.** PageMain holds three bands, in one DOM order at every width (A11Y-06):
  1. **WorkIntro**, the intro band (Patterns). Figma draws the intro column alone at the content column's start, capped at the 600px measure. **Amended by case-study D13 (Daniel, 2026-12-12):** the band is the shared `PageLayout mainSize="fill"`, and PageIntro holds the measure.
  2. **Case studies**, Home's default `Section`, with no action and no divider, with the cards in `ItemList minItemSize="wide"`: three across at 1440 (Figma's 410.67px-wide cards), one per row at 390.
  3. **Open source**, Home's `Section` with `background="brand"`, the full-bleed rhubarb band that now marks content sectioning (speaking D20), with Home's two PluginCards in `ItemList minItemSize="wide"`: two across at 1440, one per row at 390.
- **D5 · Headings and landmarks.** The page's one `h1` is "Systems teams actually use" (PageIntro), with the eyebrow "Work". The `h2`s are "Case studies" and "Open source", each heading its Section's `<section aria-labelledby>` (home-shell D13). Each card's title is an `h3`: "Posti", "OP Pohjola", "Daniel Yuschick", "Stylelint Logical CSS Plugin" and "Stylelint Defensive CSS Plugin" (home-sections D4, A11Y-13). A disclosure's summary isn't a heading. The nav's Work item is current through `SiteNavigation` (home-shell D9).
- **D6 · Disclosure: native `<details>` and `<summary>`.** Figma's Disclosure description: closed by default, the summary is the only control, with no extra button and no role overrides. So the browser gives it its keyboard support (Enter and Space toggle it), its expanded state and find-in-page, which opens a closed `<details>` where the browser supports it. It's a Server Component: it needs no state or script (home-sections D10). Its parts: **Amended by case-study D11 (Daniel, 2026-12-12):** the divider and its 16px padding are CaseStudyCard's, around its `children`, so a disclosure outside a card has none. The summary also gains a hover state: a fill of `--dy-color-surface-action-subtle-default`, one step softer than the ghost Button's hover, which was too strong here (Daniel, 2026-12-12), rounded, only under `@media (hover: hover)` (CSS-09). Its 4px by 8px padding gives the fill room, and matching negative margins keep the text where Figma draws it. The focus ring takes the same radius.
  - **Summary:** a flex row with gap `--dy-space-xs` of the chevron and the label, `Typography size="m" weight="strong"` (Figma's body/m-strong `text/default`). `list-style-type: ''` and `::-webkit-details-marker { display: none; }` remove the browser's own triangle; the build changed `list-style: none` to `list-style-type: ''` because Stylelint's `defensive-css/no-list-style-none` rejects it, as it drops list semantics in Safari (GEN-01), so there's one indicator. `cursor: pointer`. It takes the shared focus ring, as SiteHeader's home link does: `outline: var(--dy-border-width-focus) solid var(--dy-color-border-focus)` on `:focus-visible`, `outline-offset: var(--dy-space-2xs)`, `border-radius: var(--dy-border-radius-rounded-focus)` (A11Y-07). It has `min-block-size: 1.5rem`, Figma's 24px and the 2.5.8 minimum, so it grows with the text, and its label wraps rather than clipping. It spans the card's content width, so its target is wide. The focus ring's offset and width sit inside the card's inline padding, and Card clips only its media (card spec), so the ring is never cut off (prefer `overflow: clip`, inset rings only inside clipped containers). The `aria-label` adds the context after the visible label, so the name still contains it (2.5.3).
  - **Chevron:** `ChevronRightIcon` at Icon size `s`, `aria-hidden`, turned to point down with `rotate: 90deg` while `[open]`, Figma's chevron-right to chevron-down. The turn transitions with `var(--dy-motion-duration-fast) var(--dy-motion-easing-standard)` only inside `@media (prefers-reduced-motion: no-preference)` (CSS-03); otherwise it turns instantly.
  - **Divider:** the `<details>` element itself carries Figma's divider above "Key points", so it shows whether the disclosure is open or closed: `border-block-start: var(--dy-border-width-default) solid var(--dy-color-border-subtle)` and `padding-block-start: var(--dy-space-m)` (Figma's 1px stroke and 16px top padding on the Disclosure frame).
  - **Panel:** the `children`, in a `<div>` with `padding-block-start: var(--dy-space-m)` (Figma's 16px between the summary and the first point). The space belongs to the panel, so a closed disclosure, which hides it, adds none. The build moved it there from a `stack` gap on `<details>`: Chromium keeps a closed `<details>`' content box as a flex item, so the gap showed while closed, 16px more than the frame between the summary and the link (round 1 review, DW3).
  - **Scroll position:** opening a disclosure keeps its summary where it was and opens downward, as the APG disclosure pattern expects. In Chromium, PageMain's aria-hidden mark wrapper was the scroll anchor, as the band's first child, covering it. So at 1440 opening a summary near the viewport's top scrolled the page about 450px, the summary went off screen and the panel seemed to open upward (Daniel, 2026-12-11). PageMain's mark wrapper takes `overflow-anchor: none` inside `@supports` (CSS-13; Safari has no scroll anchoring), so decoration is never the anchor, on every page in that band.
  - **Name:** "Key points" repeats on the page with different panels, so each summary takes `aria-label={linkName({ label: summary, context })}`, "Key points: Posti", Figma's annotation, by home-sections D5's rule for repeated text. HTML-ARIA allows `aria-label` on `<summary>`, and the name starts with the visible label (2.5.3, A11Y-04).
- **D7 · Key points are the card's content.** The key points aren't card data: the page composes them into the card as content of its own, so CaseStudyCard stays Home's card and gains only optional `children` (Daniel, 2026-12-11: key points should "just be part of the card content, and not prop-like"; PROP-04, RX-08). `CaseStudy` is unchanged, and each case study's file holds its `keyPoints: string[]`, which its own page's "Key points" disclosure shows too (D2, amended). The page passes each card `<Disclosure context={organization} summary={labels.keyPoints}><BulletList items={keyPoints} /></Disclosure>` as its children. Home passes none, so it's unchanged (Figma's CaseStudyCard: "hidden by default, shown on the Work page"). **Amended by case-study D9:** the row of cards with their disclosures is the shared `CaseStudyList`.
  - **Placement:** the children are the last child of `Card.Content`, after the outcomes. Card's grid rows are `auto 1fr auto`, title, content and actions (`Card.module.css`), and each ItemList `<li>` is `display: grid`, so its Card stretches to the row's height (home-sections D3). So, only when children are present, CaseStudyCard's own inner `stack` inside `Card.Content` fills it (`block-size: 100%`, on the pattern's class, never on `Card.Content`, set through `data-has-more-content="true"`, which is rendered only with children, CSS-06) and the children's wrapper takes `margin-block-start: auto`. The wrapper is a pattern-owned `div` around the children, because an app pattern's Props list is its whole API, with no `className` (home-shell D2), as Speaking's invite wraps its Anchor (speaking D20; round 1 review). The `stack` composition spaces its children with `gap` (`styles/compositions.css`), not margins, so the auto margin adds to the gap and nothing overrides it. A card without children keeps today's Content exactly, so Home is unchanged. The auto margin puts every closed card's divider, summary and link on the same lines across a row, as Daniel aligned them in the frame (2026-12-10).
  - **Opening one in a row:** the row grows to the open card, and the neighbours stretch with it (ItemList D3), so their closed disclosures and links sit lower than the open card's summary until it's closed. That's the trade-off of equal-height cards that was accepted with the three-across layout (Daniel, 2026-12-10).
  - **The panel:** a new app pattern, BulletList: a `<ul>` whose `<li>`s each hold a `Typography as="span" size="m"` (Typography renders no `li`), stacked at `--dy-space-s` (Figma's 12px). The markers stay the list's own `disc`, so the list keeps its semantics in every browser, coloured `--dy-color-text-brand` through `::marker` (Figma's brand dots), with `padding-inline-start: var(--dy-space-m)`. Its "Key points" label comes from `labels.keyPoints` in `home.ts`, beside "Read the case study" (home-sections D1).
- **D8 · Open source is Home's section, retitled.** Figma renames the `h2` from Home's "I build tools for better CSS" to "Open source", and keeps the description and both PluginCards. `work.ts` sets `id: 'open-source'`, `title: 'Open source'`, the description and plugins from `sections['open-source']`, and `background: 'brand'`. PluginCard is unchanged, including its `sizes`, since its section is as wide as Home's.
- **D9 · The call to action.** One `Anchor as={Link} variant="filled" intent="brand" size="l"` under the intro's prose, "Book an intro call", to Figma's `https://cal.com/daniel-yuschick-frzuw9/30min`, which the build adds to `site.ts` as `export const INTRO_CALL_HREF`, beside `CONTACT_HREF`. `work.ts` uses it, and so does Home's "Book an intro call" in `sections['lets-work-together']`, which holds the same URL as a literal today, so the link has one source and Home renders the same. `SiteLink` is `{ href, label }`. The icon isn't stored: it's another site, so `linkIcon({ href })` gives it `ArrowUpRightIcon`, the arrow Figma draws (home-sections D5). It opens in the same tab, with no `target`, like every other link to another site, such as "View on GitHub" and the footer's profiles (home-sections D5, home-shell D10), so it announces nothing extra (anchor D12). It sits in a wrapper `div` that's `display: block` at the measure, so the Anchor keeps its own width at the column's start (Figma's 233px), and `display: grid` below a `37.5rem` container, the measure, so it fills the column as the mobile frame draws it (Figma's 342px), as Speaking's invite does (speaking D20).
- **D10 · The Markdown twin.** `/work.md`, from one new registry entry in `markdown/pages.ts`: `work: { path: '/work', render: renderWork, title: 'Work' }` (home-sections D9).
  - **Shape:** `# Systems teams actually use`, then the eyebrow and the lede as paragraphs, the two prose paragraphs, and the call to action as a list of one link, as Speaking's invite is (speaking D17). `## Case studies` and its description, then each case study as `### {organization}`, its role, summary and outcomes as paragraphs, "Key points" as a paragraph followed by a list of the points, and "Read the case study" as a link with an absolute `href`. `## Open source` and its description, then each plugin in Home's twin's shape. The disclosure, chevrons, covers and decoration have no Markdown, and the twin shows every key point, since it has nothing to collapse.
  - **Test:** `markdown/work.test.ts` checks that the title, eyebrow, lede, both paragraphs, the call to action's label and `href`, both section titles and descriptions, every case study's organization, role, summary, outcomes, the "Key points" label and every key point, every case study link's absolute `href`, and both plugins' names and links appear in the output (home-sections D9).
  - **Discovery:** the page's `metadata` sets `title` from the registry and `alternates.types['text/markdown']` to `'/work.md'`. `/llms.txt` lists it from the registry.
- **D11 · Server only.** WorkIntro, Disclosure, the cards and the page are Server Components (home-sections D10). The page adds no client code.
- **D12 · The third card is "Daniel Yuschick".** Figma's visible heading is "Daniel Yuschick", while its layers' annotations say "This portfolio". The visible text wins (Figma wins on names), and the accessible names follow the heading as every card's do (home-sections D5): "Read the case study: Daniel Yuschick" and "Key points: Daniel Yuschick". Its role is "Design Systems Architect" and its slug `portfolio` (D3; C3).

## Patterns

Each pattern follows home-shell D1 to D3: a folder in `apps/portfolio/patterns/`, a module CSS file in `@layer dy.react`, layout through the global compositions joined with `cx`, and its Props list as its whole API. Where this spec gives no gap, the build uses Figma's.

### Disclosure

A show and hide panel on native `<details>` and `<summary>` (D6). New.

- **Props:** `children: ReactNode`, the panel; `context?: string`, which names the panel when the summary's text repeats on the page and gives the summary `aria-label={linkName({ label: summary, context })}`; and `summary: string`, the visible label.
- **Element:** `<details className={styles.disclosure}>`, which carries the divider (D6), holding the `<summary>` and the panel `<div>` of the `children`, which carries the space between them (D6, Panel). It's closed on load: there's no `open` prop until a consumer needs one.
- **States:** the values that change with `[open]` (the chevron's turn) go through the pattern's own custom property, `--disclosure-chevron-rotate`, set to `0deg` and `90deg` (CSS-07). `90deg` and `1.5rem` are raw, content-driven values, as Token gaps 3 records.
- **Later:** the API is the one a `@dy/react` Disclosure would start from, but its prop names are provisional: that `/spec` settles them against PROP-07. Moving it needs its own `/spec` (Daniel, 2026-12-10).

### CaseStudyCard (changed)

Home's card (home-sections, CaseStudyCard), with optional content after the outcomes (D7).

- **Props:** `caseStudy: CaseStudy`, unchanged, and `children?: ReactNode`, the content after the outcomes.
- **`Card.Content`:** the existing stack of the summary and the outcomes, made to fill the content row only when children are present, then a wrapper `div` holding them, pinned to the content's end (D7).
- Everything else is unchanged, so Home renders exactly as before.

### BulletList

A list of plain-text points with brand bullets (D7). New. Props: `items: string[]`, each unique, so it keys its item. It renders D7's panel `<ul>`, with no `role`, so it stays a list (A11Y-03).

### WorkIntro

The page's intro band (D4, D9). New. Props: `intro: WorkContent['intro']`.

- **Element:** `<div className="full-bleed">` in PageMain, with block padding `--dy-space-layout-section-block` at both ends ("Intro band"), as SpeakingIntro's (speaking D10). PageMain owns the brand mark (speaking D8).
- **Column:** a frame with `container-type: inline-size`, holding a `stack` with `--stack-space: var(--dy-space-xl)` (Figma's 32px), capped at `max-inline-size: var(--dy-size-prose-inline-max)` and left at the frame's inline start, as Figma draws it. It holds `PageIntro`, `Prose` with `intro.body`, and the call to action's wrapper (D9).

### The page

`app/work/page.tsx` renders, in the root layout's `main`, `<PageMain>` holding `WorkIntro`, the Case studies `Section` with an `ItemList minItemSize="wide"` of `<li>`-wrapped CaseStudyCards, and the Open source `Section` with an `ItemList minItemSize="wide"` of `<li>`-wrapped PluginCards, each `<li>` keyed by its `href`, as Home's are. It exports `metadata` (D10).

## Content

`content/work.ts` holds this copy exactly as typed in Figma, apostrophes included. The case studies' copy lives in their own files (D2, amended), and includes the drafted key points of C1 and C2.

- **Eyebrow:** "Work".
- **Title:** "Systems teams actually use".
- **Lede:** "I lead and build design systems for large organizations, from token architecture and release cycles to the people who rely on them."
- **Body**, two paragraphs of text segments:
  1. "A design system is only as good as the trust teams put in it. When that trust runs out, teams build around the system, and every workaround makes the next one easier. Reversing that is what I do best: taking a legacy system buried in trust debt and giving it a direction people can believe in again. Most of that work happens with people: making the case to leadership, listening to the teams who rely on the system, and mentoring the ones who’ll carry it forward."
  2. "That means owning more than the code and design. I define the roadmap, the release cycles, the governance and the support model, and the measures that show whether any of it is working. Then I build the tokens, components, documentation and AI workflows that bring them all together, with rules clear enough for the people using the system and the agents building with it."

  Rewritten by Daniel, 2026-12-11, in Figma too: his approach to systems in general, not the case studies the cards already name.

- **Call to action:** "Book an intro call" → `INTRO_CALL_HREF` (D9).
- **Case studies** (`id: 'case-studies'`): "Case studies", "How I’ve rebuilt legacy design systems, and the trust around them."
  1. **Posti**, "Design System Lead" → `/work/case-studies/posti`.
     - Summary: "Led an EAA-driven rebuild: a three-year roadmap, predictable releases and a monorepo of packages teams could adopt one at a time."
     - Outcomes: "2 major versions and 48 sprint releases, all on time · 46 accessibility fixes in one release · info session attendance tripled" (Daniel, 2026-12-11: from the first major release's notes, and average attendance from about 20 to 60)
     - Key points (C1):
       1. "Aligned the directors of technology and design on a three-year roadmap, broken down into major and biweekly “sprint” releases." (Daniel, 2026-12-11: major releases were about every six months, not annual)
       2. "Introduced shared terminology and a three-tier token architecture that served Posti’s multiple brands." (Daniel, 2026-12-11: mention the multi-brand token scope)
       3. "Moved the system into a monorepo of separately shipped packages, so products could adopt it incrementally."
       4. "Ran every major release through community planning, visual regression testing and release-candidate testing with core product teams, with migration guides."
       5. "Set up monthly info sessions, biweekly office hours, a centralized support channel with automated release updates, and versioned documentation with deprecation policies." (Daniel, 2026-12-11)
  2. **OP Pohjola**, "Lead Design System Engineer" → `/work/case-studies/op-pohjola`.
     - Summary: "Turned a web-only system into one multi-platform system for web, Android and iOS, built to carry the 2030 Omnichannel initiative."
     - Outcomes: "One system across 3 platforms, up from 1, with shared conventions and docs · 4 pilot projects through canary releases" (Daniel, 2026-12-11)
     - Key points, as in the mobile frame:
       1. "Reshaped the system team around designers and web, Android and iOS developers."
       2. "Set up a core system team, with extension libraries for the banking and insurance domains."
       3. "Defined one taxonomy for tokens, components and properties, and a three-tier token architecture for light, dark and high-contrast modes."
       4. "Replaced manual icon and token handoffs with AI-assisted pipelines from Figma to each platform’s codebase."
       5. "Built AI workflows on the system’s own coding rules, with the Zeroheight and Figma MCP servers, so AI-assisted code followed its conventions and EAA requirements."
  3. **Daniel Yuschick**, "Design Systems Architect" → `/work/case-studies/portfolio` (D12).
     - Summary: "A design system serving a single product: this site. AI agents do the building, and every change has to prove itself against the system’s own rules."
     - Outcomes: "Figma to approved spec to reviewed build, for every component and page: measuring impact over time"
     - Key points (C2):
       1. "Tokens and icons synced from Figma, built to CSS, SVG and React, with contrast pairs checked at build time."
       2. "Every component and page starts as a spec, approved only when a person merges it."
       3. "Builds held to deterministic gates, hooks and a cold AI reviewer, for three review rounds at most."
       4. "Coding standards with permanent rule IDs, enforced by ESLint and Stylelint wherever a tool can check them."
       5. "A conformance scorer that records rules met, escape hatches and adoption on every pull request."
- **Open source** (`id: 'open-source'`): "Open source", "Stylelint plugins for CSS that holds up in the real world.", with Home's two plugins (D8).

## Content to confirm

`work.ts` holds every value below in one place. The build uses the stand-in shown, and Daniel can correct any of them in the spec PR's review.

| #   | What                                                                                                                                                               | Stand-in                   |
| :-- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------- |
| C1  | Posti's key points. The final frames draw Posti's disclosure closed, so Figma holds none. They're drafted from the deck's Posti page in the shape of OP Pohjola's. | As in Content              |
| C2  | The portfolio's key points. Figma holds none. They're drafted from what the repo does (AGENTS.md, `/spec`, `/implement`, `@dy/evals`).                             | As in Content              |
| C3  | The third card's heading, "Daniel Yuschick", where its layers say "This portfolio" (D12).                                                                          | As in Figma's visible text |
| C4  | Retired 2026-12-11: Home shows Work's OP Pohjola summary and outcomes, from one source (D2, amended).                                                              | Work's copy                |
| C5  | The Cal.com link, Figma's annotation, `https://cal.com/daniel-yuschick-frzuw9/30min`.                                                                              | As in Figma                |

## Token gaps

1. **The call to action's container threshold.** `37.5rem` (D9), the measure's value as a raw content-driven length, since a container query can't read a custom property (home-shell D4).
2. **The key points' markers.** Figma draws a 6px brand dot. The list's own `disc` marker, coloured with `--dy-color-text-brand`, is the font's dot, so it can differ by a pixel or two. A drawn dot would need a size token and would drop the native marker (D7). The marker's size isn't a visual difference to raise: its position and colour are.
3. **The disclosure's raw values.** The chevron's `90deg` turn and the summary's `1.5rem` minimum block size, 2.5.8's 24px, have no tokens (D6).

## Accepted differences

- **The cards in the desktop frame.** Figma's 1440 frame renders each case study card's instance at a fixed 278px inside its 415px list item, so its outcomes overlap "Read the case study" and the closed "Key points" summary is clipped. The page renders each card at its content's height, with every part visible, as the mobile frame and the component draw it. The frame's card height is a Figma artefact, not the design (Daniel, 2026-12-10 alignment notes, D7).
- **CaseStudyCard's role and outcomes.** The page renders the role as `Typography size="s" weight="strong" intent="brand"` and the outcomes as `size="s" intent="highlight"`, as Home's cards were built (home-sections, CaseStudyCard), where both frames draw an orange regular role and larger neutral outcomes. CaseStudyCard is shared with Home, so a fix belongs in one change for both pages. Accepted (Daniel, 2026-12-11).
- **PluginCard's cover height.** Card.Media is always 16:9 (card D10), so each cover is about 340px tall at 1440 and 180px at 390, where the frames draw about 225px and 120px, as on Home. Accepted (Daniel, 2026-12-11; media-kit D16's model).
- **The footer at 390.** SiteFooter stacks the mark above the quote, where the narrow frame puts them side by side. It's the shared shell, so a fix belongs there, once for every page (media-kit, Accepted differences). Accepted (Daniel, 2026-12-11).
- **Card titles, PluginCard's downloads line and the brand band's decoration.** Each card's `h3` renders about 1.2x larger than the frames draw it, PluginCard's downloads line is semi-bold where they draw it regular, and the brand band shows Section's diagonal slants where the 390 frame draws vertical stripes. All three come from patterns shared with Home, built as Home's are, and what matters is that Card.Media holds 16:9 (card D10). Accepted (Daniel, 2026-12-11).
- **The h1 in the desktop frame.** The 1440 frame's h1 reads "Systems / teams use", with a gap where "actually" belongs. That's a Figma rendering glitch: the page renders "Systems teams actually use", as the 390 frame and Content give it. Accepted (Daniel, 2026-12-11).
- **OP Pohjola's open disclosure at 390.** The mobile frame draws OP Pohjola's key points open, to show the panel. The page loads with every disclosure closed (D6). The capture's OP Pohjola card is shorter by its panel, and the cards below it sit higher.

## Done when

- `pnpm dev` shows Work on `localhost:3000/work` at 390 and 1440, matching the frames within the content's natural reflow and the accepted differences. At 1440, the intro column is at the content's inline start, the three case study cards are across one row with their key points summaries and links aligned, and the two plugins are side by side on the brand band. At 390, everything is in one column and the call to action fills it.
- The nav's Work item has `aria-current="page"`. No footer link does.
- A closed card shows only the divider, its padding and the summary below the outcomes, and the panel's gap appears only when it's open.
- Each "Key points" summary toggles its panel with a click, Enter and Space, exposes its expanded state, and has the name "Key points: {organization}". Its chevron points right when closed and down when open, and turns without a transition under reduced motion. Find-in-page reaches a closed panel's text in Chromium; elsewhere it's the browser's own behaviour and not a gate (D6). A Vitest test renders every Work card, finds each summary (`getAllByText('Key points')`) and asserts its `aria-label`, read with `getAttribute`, since the app's Vitest setup has no jest-dom matchers (as `Announcer.test.tsx` reads its attributes; round 1 review). Enter and Space are the browser's own activation of a `<summary>`, which jsdom doesn't emulate, so the test clicks it and the keys are checked by hand. axe checks the names in the build.
- Home renders exactly as before, its case study links going to `/work/case-studies/posti` and `/work/case-studies/op-pohjola`, and About's bio links go to the same two URLs. `home-sections.md` and `about.md` are amended to match (D3).
- `curl localhost:3000/work.md` returns `text/markdown` with D10's shape, its links absolute. `/llms.txt` lists `/work.md`. The page's head has the `text/markdown` alternate and the title "Work · Daniel Yuschick".
- Keyboard: the call to action, every summary, every "Read the case study" and every "View on GitHub" link are reachable in DOM order at both widths, each with a visible focus ring.
- axe reports no violations. The outline is one `h1`, two `h2`s and five `h3`s. Each section is a region named by its `h2`. The case study list announces three items and the plugin list two, and each open panel's list announces its five points.
- In forced colours, the disclosures' dividers, the chevrons, the key points' markers (forced colours replace `::marker`'s brand colour with the system text colour, which the build checks in Chromium's forced-colors emulation), the summaries' focus rings, the cards' borders and the accent rules stay visible, and the BrandMark drops out.
- The gates pass (`pnpm turbo run lint check-types build test`, `pnpm format:check`), with Vitest coverage for Disclosure (closed by default, its name with and without `context`, the panel's content), CaseStudyCard with and without children, BulletList, the content test of D2 and the Work renderer, and a `pattern-reviewer` pass finds no violations of this spec or the standards.

## Open questions

None.
