---
page: About
route: /about
figmaNodes:
  desktop: 358:16865
  mobile: 526:24643
  patterns: 526:24487
---

# About

## Purpose

The About page: who Daniel is, in his own words, and the materials a hiring manager, event organiser or editor asks for (the CV, the deck and the media kit). It sits in the shell [`home-shell.md`](home-shell.md) defines and follows the content and Markdown conventions of [`home-sections.md`](home-sections.md). Their decisions (home-shell D1 to D17, home-sections D1 to D12) apply here unchanged unless this spec says otherwise.

These are app patterns in `apps/portfolio`, not `@dy/react` components (home-shell, Purpose).

## Sources

| What                              | Figma node                                                                |
| :-------------------------------- | :------------------------------------------------------------------------ |
| About, desktop (1440)             | 358:16865                                                                 |
| About, mobile (390)               | 526:24643                                                                 |
| The About patterns (Section)      | 526:24487                                                                 |
| Materials, in PageAside (`width`) | 542:47013 (`wide` 542:46987, `narrow` 542:47000); 526:24541 is deprecated |
| Pronouns and profiles (D17)       | 568:37885 (desktop "Asides" 568:37840), 568:37978 (mobile)                |
| BrandMark                         | 517:15489                                                                 |
| Daniel's annotations on the page  | on 358:16865: the page grid, BrandMark, bio column, aside, inline links   |

As in the Home specs, Figma's `width=wide|narrow` variants document a layout at each container size and are never props (home-shell D4).

## Decisions

- **D1 · One content source, two renderings.** Everything the page shows comes from `apps/portfolio/content/about.ts`, a typed module like `home.ts` (home-sections D1, D2), which the page and its Markdown twin (D12) both read, so they can't drift. It exports one `about` object, `satisfies AboutContent`:

  ```ts
  export interface AboutContent {
    eyebrow: string;
    title: string; // the h1
    lede: string;
    bio: ProseParagraph[];
    materials: MaterialsContent;
    profiles: ProfilesContent; // Media kit's, shared (D17)
  }
  ```

  `ProseParagraph` comes from the Prose pattern, `MaterialsContent` from Materials and `ProfilesContent` from Profiles, each exported from its `*.types.ts` (home-sections D2). Interface strings that belong to a pattern stay in it (home-shell D15). The page's `<title>` reads the registry's title, "About" (D12), so the string has one source.

- **D2 · Prose is text and link segments.** A bio paragraph is a list of segments, which the page's Prose pattern and the twin's `prose` helper both walk in order, so a link or an emphasis can't exist in one rendering and not the other:

  ```ts
  export type ProseSegment =
    | { kind: 'text'; text: string }
    | { kind: 'emphasis'; text: string }
    | { kind: 'link'; href: string; label: string };
  export type ProseParagraph = ProseSegment[];
  ```

  A `link` segment's `href` is required: there's no link without a destination (D3). `emphasis` is stress, as Figma's one italic word ("assistant _to_ the web master"), and renders a native `<em>` inside the paragraph's Typography, so it keeps the paragraph's type and gets the stress role. That's typography D14's own rule: "Text that should keep the surrounding type uses a native inline element, such as `<em>`, which inherits", whereas a nested `Typography as="em"` resets to its defaults. The text is still in a Typography, so it isn't an exception to home-shell D1. Segments carry their own spaces and punctuation, exactly as typed.

- **D3 · Site links now, data links when the data exists.** Two kinds of link, two rules (Daniel, 2026-12-08):
  - **Site links** go to this site's pages, and are coded now even when the page isn't built yet, like the nav routes and the footer (home-shell, SiteHeader Routes). On About: OP Pohjola → `/work/case-studies/op-pohjola`, Posti → `/work/case-studies/posti` (work D3), "speak at conferences" → `/speaking`, "horror fiction" → `/writing/books` (from the paragraphs' annotations) and the Materials "Media kit" → `/media-kit` (the item's annotation, and `site.footer.links`). They 404 until those pages exist.
  - **Data links** belong to a content item, such as a talk's slides or video or an event's site. They render only when the data exists, and nothing renders in their place: no link, no filler (home-sections D12's missing-links rule, generalised). About has no data links today; the rule applies to every page from here on.

- **D4 · Links in prose.** Every link follows home-shell D10 with `as={Link}`, and a link in running text is an `Anchor variant="inline" intent="brand"`, the brand-coloured underlined link Figma draws (`text/action/brand/default`). A link to another site gets `iconTrailing={linkIcon({ href })}`, so the up-right arrow (home-sections D5), and a site link gets none, since `linkIcon` returns the pattern's `icon`, which Prose doesn't pass. Figma's paragraphs are hyperlinked text, which can't hold an inline icon, so the frames draw the external links without the arrow; the arrow is home-shell D10's rule for every link to another site, and this spec keeps it. Daniel settles that difference in this spec's review: merging it with D4 as written accepts the arrows, so the build doesn't raise them as a visual difference. No link text repeats with a different destination, so none needs `linkName` (home-sections D5).
- **D5 · No photo.** About has no headshot or other image (Daniel, 2026-12-08). The Hero's headshot is Home's.
- **D6 · Headings.** The page's one `h1` is "Hey y'all", a `Heading as="h1" size="l" intent="strong"`: Heading's `l` is Figma's display/l, and uppercases it with CSS, so the source text stays in sentence case (A11Y-15, the Hero's eyebrow). The eyebrow "About" sits before it, as on the Hero. Materials' title is the one `h2`. Nothing else is a heading (A11Y-13). **Amended by D17:** "Pronouns and profiles" is a second `h2`, after Materials.
- **D7 · Landmarks.** The shell's banner, `main` and contentinfo (home-shell D7). Inside `main`, Materials is a `<section aria-labelledby="materials">`, a region named by its `h2`, as every Home section is (home-shell D7). The aside's annotation asks for `<aside aria-labelledby>`, but a complementary landmark belongs at the top level, never inside `main` (WAI-ARIA APG, Landmark Regions; axe's `landmark-complementary-is-top-level`), and Materials is part of the page's content, so it can't leave `main` either. So this overrides the annotation on A11Y-13's landmark semantics and A11Y-14's zero axe violations, and merging this spec approves it. The intro and bio are the page's main content and need no landmark of their own. PageAside now renders that region for every aside (speaking D19, amended). Pronouns and profiles is a second such region, `aria-labelledby="pronouns-and-profiles"` (D17).
- **D8 · One DOM order at every width.** Eyebrow, `h1`, rule, lede, the bio paragraphs, then Materials, then Pronouns and profiles (D17). The aside's annotation puts Materials beside the main column on wide containers and below it on narrow ones, and the mobile frame follows it, so focus and reading order match the visual order at every width (A11Y-06, home-shell D3, D14).
- **D9 · Layout responds to the container.** AboutIntro's frame is `container-type: inline-size`, and its one child, the layout, answers the frame's query, since an element can't query its own container (home-shell, SiteFooter). The layout is a flex row, `justify-content: center` in the content column, with gap `--dy-space-2xl`: the main column at `flex: 0 1 var(--dy-size-prose-inline-max)` (the reading measure, Daniel's bio-column annotation) and the Materials wrapper at `flex: 0 0 20rem` (Figma's 320px, Token gaps 1), its border and padding included (the reset's `box-sizing: border-box`). Below a `61rem` container, about where the 600px column, the gap and the 320px aside stop fitting (the build measures it against the content and records the final raw `rem` here, home-shell D4), it becomes a column (`flex-direction: column`, `align-items: stretch`) whose children take `flex: none`, so the wrapper's `20rem` basis doesn't become a block size, and span the available width up to the same measure (`max-inline-size: var(--dy-size-prose-inline-max)` and `margin-inline: auto` on the layout), centred in the content column. No viewport query, no `order` (home-shell D3, D4). **Amended by D17:** the "Materials wrapper" is now the asides wrapper, which holds both PageAsides and takes the same `20rem` basis, `align-self: start` in the row and `stretch` in the column. **Amended by case-study D13 (Daniel, 2026-12-12):** the band, frame, layout and asides wrapper are the shared `PageLayout`, with `asideSize="s"` and `mainSize="prose"`. Stacked, it no longer wraps, which removes 54px to 85px of empty space below the stacked asides.
- **D10 · Materials is sticky beside the bio.** In the row only, Materials' wrapper is `position: sticky` with `inset-block-start: var(--site-header-space-scroll-offset)`, the shell's header offset (home-shell D11), and `align-self: start`, so it stays in view below the sticky header while the bio scrolls (the aside's annotation). In the column it's `position: static` with `align-self: stretch`, so it spans the column. Materials is short (about 15rem tall at 1440), so it fits below the header on any viewport tall enough for the row. It's sticky, not fixed, so it never covers the bio, and the sticky header never hides it or a focused link in it (A11Y-07, 2.4.11). **Amended by D17: no longer sticky.** With Pronouns and profiles below it, the aside column is about 47rem tall at 1440, too tall to fit below the header on a short viewport, and speaking D10 allows `isSticky` only for an aside that fits. Both asides are static at every width.
- **D11 · The lede is a pattern-owned display/s paragraph, until Typography has display sizes.** Figma sets the lede in display/s, the heading family at the bold weight, as text, not a heading. Typography's sizes stop at body `xl`, and a lede isn't a heading (A11Y-13), so neither component offers it today. Daniel chose to build now with the stopgap home-sections already uses for EventTicket's day (Daniel, 2026-12-08), rather than wait for the `/spec typography` that adds display sizes (home-sections Token gaps 2). So the lede is a pattern-owned `<p>` in AboutIntro, set with Heading's own display/s tokens: `font: var(--dy-font-weight-bold) var(--dy-font-size-display-s) / var(--dy-font-line-height-tight) var(--dy-font-family-heading)`, `letter-spacing: calc(var(--dy-font-letter-spacing-none) * 1em)`, in sentence case, and `color: var(--dy-color-text-default)` (Figma's `text/default`). It's the second exception to home-shell D1's text rule, after EventTicket's day, and its CSS carries a `TODO` to become a `Typography` at the display/s step once that re-spec merges, when both exceptions go. The lede, with the eyebrow, the `h1` and the accent rule, now lives in the shared PageIntro pattern, unchanged (speaking D9).
- **D12 · The Markdown twin.** `/about.md`, served by home-sections D9's route from one new registry entry in `markdown/pages.ts`: `about: { path: '/about', render: renderAbout, title: 'About' }`.
  - `markdown/about.ts` exports `renderAbout()`, and `markdown/prose.ts` a `prose({ paragraph })` helper (TS-03) that walks one `ProseParagraph`: `text` through the existing `escapeMarkdown`, `emphasis` as `*{escaped text}*`, and `link` through the existing `link({ href, label })`, so links are absolute, joined with no separator. `escapeMarkdown` is unchanged: on a segment that starts with a block marker it adds a backslash, which is valid CommonMark mid-line too, so the output stays correct, and the `prose` test pins that case (`-` mid-line renders `\-`). Both have sibling tests (FS-05).
  - **Shape:** `# Hey y'all` (the `title`, in its source case), the eyebrow and the lede as paragraphs under it, one paragraph per bio entry, then `## Materials`, its description as a paragraph and its items as a list of links, then `## Pronouns and profiles`, its description and the shared `profileList` helper's "{term}: {value}" list, each profile value as a link (D17, media-kit D13). A download keeps its visible label, which names its type and size (D13). Decoration (BrandMark, the accent rule) and the icons have no Markdown.
  - **Test:** the renderer test checks that every segment's escaped text and every link's absolute `href` in `content/about.ts`, the title, eyebrow, lede, every Materials label and `href` and every profile appear in the output, so a field added to the page but not the twin fails a test (home-sections D9).
  - **Discovery:** the page's `metadata` sets `title: 'About'` and `alternates.types['text/markdown']` to `'/about.md'`. `/llms.txt` lists the twin with no change of its own, since it reads the registry.
- **D13 · The downloads.** The two PDFs are copied into `apps/portfolio/public/` once, at the build, from Daniel's local files outside the repo, keeping their names, which say what a downloaded file is. From then on the copies in `public/` are the source:

  | Item | Source                                                                      | Served at                                    | Size                     |
  | :--- | :-------------------------------------------------------------------------- | :------------------------------------------- | :----------------------- |
  | CV   | `/Users/danielyuschick/Documents/daniel-yuschick--design-systems--cv.pdf`   | `/daniel-yuschick--design-systems--cv.pdf`   | 64,091 bytes (64 KB)     |
  | Deck | `/Users/danielyuschick/Documents/daniel-yuschick--design-systems--deck.pdf` | `/daniel-yuschick--design-systems--deck.pdf` | 5,346,230 bytes (5.3 MB) |

  Each link has the `download` attribute, so Anchor appends "(downloads file)" to its name (anchor D12), and its visible text names the format and the size, as the items' annotation asks: "CV (PDF, 64 KB)" and "Deck (PDF, 5.3 MB)" (decimal units, rounded to two significant figures; the frames show the same text). The href has a file extension, so the Link adapter renders a plain `<a>` (home-shell D10). A content test (`content/about.test.ts`) checks that each download's `href` names a file in `public/`, and that the size in its label is `formatFileSize({ bytes })` of the file's byte length, so a replaced PDF fails the test until its label is updated. `utils/formatFileSize.ts`, with a sibling test (home-shell D2, FS-05), writes decimal units: whole `KB` (`Math.round(bytes / 1000)`) while that is below 1,000, otherwise `MB` to one decimal place, so 64,091 bytes is `64 KB`, 999,499 is `999 KB`, 999,500 is `1.0 MB` and 5,346,230 is `5.3 MB`. Below 1,000 bytes or from 1,000,000,000 it throws, since no download is that size. Its test pins those values and the throws.

- **D14 · The brand mark is pinned to the band's block-end and inline-end corner.** AboutIntro renders a `BrandMark` in its decoration wrapper, which follows BrandMark's Placement as written: the band's first child, `aria-hidden`, `position: absolute`, `inset: 0`, `grid-column: full` and `grid-row: auto`, so it covers the whole band, block padding included. The "main content area" of the annotation is that band, the page's content between the header and the footer: in the 1440 frame the mark bleeds past the frame's edge, which is the viewport's, so the mark is pinned to the band's corner at the viewport's edge, as the Hero's brand panel reaches it, and it's Figma's size at every width (home-sections, BrandMark; Daniel, 2026-12-08). Daniel's annotation pins it to the bottom-right of the main content area showing only its left three slashes, which the frames draw as 70.3% of its width inside the band and its block end 37.6% of its height below the band's: the wrapper sets `--brand-mark-inset-inline-start: 100%`, `--brand-mark-inset-block-start: 100%` and `--brand-mark-translate: -70.3% -62.4%`. Percentages of the mark's own box keep that crop at any band size (Token gaps 2). The same values apply at every width: at 390 the mark's inline start sits about 360px before the band's, so the band shows a broad section of its slashes, and the mobile frame 526:24643 draws exactly that, at full size, with no mobile override. BrandMark gains the one property it lacks, `--brand-mark-inset-block-start`, defaulting to today's `50%`, so the Hero and the brand Sections are unchanged. This extends home-sections' BrandMark, as home-sections D11 extended the shell's Section: home-sections isn't edited, and this decision is the extension of record. Its forced-colours rule is unchanged, and it's static (home-sections D8). **Amended by speaking D8:** the band's `position`, `overflow` and `isolation` and the mark's decoration wrapper, with these exact values, move into the shared PageMain pattern that wraps AboutIntro, so every non-Home page gets the same mark from one place. PageMain's only child here is AboutIntro and it adds no padding, so the mark's position is unchanged.
- **D15 · Server only.** Every pattern here is a Server Component (home-sections D10). Nothing needs state or browser APIs: the stickiness and the layout change are CSS.
- **D16 · The headshot assets ship with this build.** Daniel's commit on the build branch keeps `apps/portfolio/assets/daniel-yuschick--official.jpg` as the original headshot Home's Hero shows, and adds `apps/portfolio/assets/daniel-yuschick--official--alt.jpg`, an alternative kept for the new branding, which nothing references yet (the files' names in the repo, as `content/home.ts` imports the first). Both are outside About's patterns, and Daniel approved shipping them in this PR (Daniel, 2026-12-08). D5 is unchanged: About shows no photo.

- **D17 · Pronouns and profiles, shared with Media kit.** About shows Media kit's "Pronouns and profiles" block too, below Materials, in both frames (Daniel, 2026-12-12). It's the same content and the same pattern: `content/profiles.ts` exports `profiles`, `satisfies ProfilesContent`, which `about.profiles` and `mediaKit.profiles` both are, so the two pages can't drift, and the `Profiles` pattern renders its `<dl>` on both (media-kit D12, amended). Its description, "How to refer to me, and where to find me.", was generalized from Media kit's promo-post wording so it reads on both pages (Daniel, 2026-12-12). AboutIntro's asides wrapper holds two `PageAside size="s"`, Materials then Pronouns and profiles. PageAside spaces consecutive asides itself (speaking D19, amended): in the row they touch, so their inline-start rules run as one, with each one's block padding between them; stacked, the later one takes no block-start rule and sits `--dy-space-2xl` below the first, as the mobile frame draws it without a divider (Daniel, 2026-12-12). The wrapper is a plain block: a grid sized its rows for a narrower SectionHeader, whose inline-size container has no intrinsic width, and left about 27px under each aside. **Amended by case-study D6 (Daniel, 2026-12-12):** the block's terms are display/2xs with 24px between rows, through `DescriptionList`.

## Patterns

Each pattern follows home-shell D1 to D3: a folder in `apps/portfolio/patterns/`, a module CSS file in `@layer dy.react`, layout through the global compositions joined with `cx`, and its Props list as its whole API. Where this spec gives no gap, the build uses Figma's.

### AboutIntro

The page's content band: the intro, the bio, Materials and Pronouns and profiles, over the BrandMark. Like the Hero, it isn't a Section: it has no `h2` header of its own.

- **Element:** a `<div className="full-bleed">` in PageMain (speaking D8), with block padding `--dy-space-layout-section-block` at both ends (the "About intro" frame). PageMain owns the `position`, `overflow`, `isolation` and the BrandMark.
- **Props:** `about: AboutContent` (D1).
- **Decoration:** PageMain's, placed as D14 says (speaking D8). **BrandMark's one change:** `BrandMark.module.css` replaces `inset-block-start: 50%` with `inset-block-start: var(--brand-mark-inset-block-start, 50%)`, so the Hero and the brand Sections render as before; the build checks both against Home's frames.
- **Frame:** the band's content-column child, `container-type: inline-size`, holding one layout element (D9), which holds the main column, then the asides wrapper (D17).
- **Main column:** a `stack` with `--stack-space: var(--dy-space-xl)` of:
  1. **Intro and lede** (PageIntro, speaking D9, which keeps this markup): a `stack` with `--stack-space: var(--dy-space-s)` of the eyebrow, `Typography size="s" weight="strong" casing="uppercase" intent="brand"` ("About", uppercased by CSS, A11Y-15), the `h1` (D6), and the accent rule, the same `aria-hidden` `<span>` as SectionHeader's (`inline-size: 4rem`, `border-block-start: var(--dy-border-width-strong) solid var(--dy-color-border-primary)`, visible in forced colours).
  2. **Lede:** the lede, a pattern-owned `<p>` in display/s (D11).
  3. **Bio:** a `Prose` with `about.bio`.
- **Asides wrapper (D17):** a `<div>` with `flex: 0 0 20rem` and `align-self: start` in the row, `flex: none` and `align-self: stretch` in the column (D9), holding the two asides below.
- **Materials aside:** a `PageAside size="s"` (no longer `isSticky`, D10 amended) with `about.materials`' `id`, `title` and `description`, holding `Materials` (speaking D19, amended): PageAside renders the region, its `h2`, the accent rule and the description. It carries the separator, a `var(--dy-border-width-default) solid var(--dy-color-border-subtle)` border: `border-inline-start` in the row (`wide`), with block padding of the eyebrow's line plus `s`, so its heading lines up with the `h1` (speaking D19, amended), and `--dy-space-xl` inline-start padding, so it hugs Materials (Daniel, 2026-12-09, revising the 1440 frame); `border-block-start` in the column (`narrow`), with `--dy-space-xl` above. It's the same container query that switches the layout, which Materials can't answer itself, since an element can't query its own container (home-shell, SiteFooter). A border, so it stays visible in forced colours (CSS-08).

### Prose

Running text from segments (D2). It's general, so later pages (case studies, the media kit) reuse it.

- **Props:** `paragraphs: ProseParagraph[]`.
- **Element:** a `stack` `<div>` with `--stack-space: var(--dy-space-l)` (the Bio frame's 24px), holding one `Typography size="m"` `<p>` per paragraph (Figma's body/m, `text/default`).
- **Segments:** `text` renders as its string; `emphasis` as a native `<em>`, so it keeps the paragraph's type (D2, typography D14); `link` as an inline Anchor (D4). Each paragraph is keyed by its text and each segment by its kind and where its text starts, from `keyParagraphs`, a sibling utility with a sibling test (home-shell D2, FS-05), since `@eslint-react/no-array-index-key` rejects array-index keys.

### Materials

The materials' links for hiring managers, event organisers and editors, in the PageAside beside or below the bio, under its header (speaking D19, amended). Figma's "Links (ul)" in About's PageAside instances; the Materials component 526:24541 is deprecated.

- **Props:** `items: MaterialsItem[]`. `about.materials` is `MaterialsContent`, where `MaterialsContent` is `{ id: string; title: string; description: string; items: MaterialsItem[] }` and `MaterialsItem` is `{ href: string; icon: IconComponent; isDownload?: boolean; label: string }` (PROP-05). `isDownload` is left out for a page link.
  AboutIntro passes its `id`, `title` and `description` to PageAside and its `items` to Materials.
- **Element:** a `<ul role="list">` that's a `stack` with `--stack-space: var(--dy-space-m)` (Figma's "Links (ul)" gap), with no block padding: PageAside's `--dy-space-l` is the space under the header (speaking D19, amended). Each `<li>` holds a `Typography as="span" size="m"` (Figma's body/m, home-shell D1), which holds an `Anchor variant="inline" intent="strong"`, whose inline form takes the Typography's type with `iconLeading={item.icon}` and `as={Link}`, plus `download` when `isDownload`. The icon is decorative: the text names the item (A11Y-08).
- **Items (`about.materials`):** `id: 'materials'`, title "Materials", description "For hiring managers, event organizers and editors.", and:
  - "CV (PDF, 64 KB)" → `/daniel-yuschick--design-systems--cv.pdf`, `DownloadIcon`, `isDownload: true` (D13).
  - "Deck (PDF, 5.3 MB)" → `/daniel-yuschick--design-systems--deck.pdf`, `DownloadIcon`, `isDownload: true` (D13).
  - "Media kit" → `/media-kit`, `NewspaperIcon`, a site link (D3).

- **Pronouns and profiles aside:** a `PageAside size="s"` with `about.profiles`' `id`, `title` and `description`, holding `<Profiles items={about.profiles.items} />` (media-kit D12, amended).

### The page

`app/about/page.tsx` renders `<PageMain><AboutIntro about={about} /></PageMain>` in the root layout's `main` (speaking D8), and exports `metadata` (D12). The nav's About item is current through `SiteNavigation` (home-shell D9).

## Content

`content/about.ts` holds this copy exactly as typed in Figma, apostrophes included (Content to confirm C2). Links are written `[text](href)` here; in `about.ts` each is a `link` segment, and the one italic word an `emphasis` segment.

- **Eyebrow:** "About".
- **Title:** "Hey y'all".
- **Lede:** "I'm Daniel, a design systems lead, architect and engineer in Helsinki. I turn design intent into accessible, AI-ready systems that teams actually want to use."
- **Bio:**
  1. I've been building for the web for over 25 years. It started in Notepad, with one undo, and a first job title of assistant web master (or assistant _to_ the web master, depending on who you asked). For a long time I wasn't designer enough for the design team or techy enough to be a developer. That in-between became my career: UI, then UX, frontend then accessibility and, eventually, design systems.
  2. Most recently I've led design system work at [OP Pohjola](/work/case-studies/op-pohjola) and [Posti](/work/case-studies/posti), rebuilding trust in legacy systems and getting them ready for the European Accessibility Act. Lately that also means AI-driven workflows: tokens and icons synced from Figma, specs before code, and agents held to the same standards as the rest of the team. This site is built exactly that way, and the whole thing is [open on GitHub](https://github.com/yuschick/daniel-yuschick).
  3. I write about design systems and the frontend for [Smashing Magazine](https://www.smashingmagazine.com/author/daniel-yuschick/), [CSS-Tricks](https://css-tricks.com/author/danyuschick/) and [LogRocket](https://blog.logrocket.com/author/danielyuschick/), and was Smashing's [Person of the Week](https://www.smashingmagazine.com/person-of-the-week/daniel-yuschick/) in September 2024. I [speak at conferences](/speaking) across Europe and the US, from zeroheight's [Converge](https://converge.zeroheight.com/) to Deque's [axe-con](https://www.deque.com/axe-con/), usually with a zombie or two in the slides. I also maintain two Stylelint plugins, [Defensive CSS](https://github.com/yuschick/stylelint-plugin-defensive-css) and [Logical CSS](https://github.com/yuschick/stylelint-plugin-logical-css), for CSS that holds up in the real world.
  4. Community keeps me honest. Before moving to Finland, I taught front-end engineering to career changers in the US. Now I mentor through two Helsinki non-profits, [Hive Helsinki](https://www.hive.fi/en/) and [Codebar](https://codebar.io/helsinki), and I'm an active member of the [Redwoods](https://joinredwoods.com/members/) design system community.
  5. Outside of systems, I write [horror fiction](/writing/books) (it's always October for me), keep track of what I'm reading on [Goodreads](https://www.goodreads.com/author/list/19160978.Daniel_Yuschick), and have a love for great chocolate and beautiful tattoos. If you've caught one of my talks, you might've even won some Finnish chocolate. And if you haven’t, there’s always next time!
- **Materials:** as in Materials, Items.
- **Pronouns and profiles:** `content/profiles.ts`, as in media-kit, Content (D17).

## Content to confirm

`about.ts` holds every value below in one place. The build uses the stand-in shown, and Daniel can correct any of them in the spec PR's review.

| #   | What                                                                                                                                                                                                         | Stand-in                                                                                                    |
| :-- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------- |
| C1  | The download labels name a size, as the items' annotation asks; Figma drew "CV (PDF)" and "Deck (PDF)" before the files existed.                                                                             | "CV (PDF, 64 KB)" and "Deck (PDF, 5.3 MB)", now in both frames too                                          |
| C2  | Paragraph 5 uses curly apostrophes in "haven’t" and "there’s"; every other apostrophe on the page, and in `home.ts`, is straight.                                                                            | As typed in Figma                                                                                           |
| C3  | Four bio links have hrefs only in their annotations, not as Figma hyperlinks: OP Pohjola, Posti, "speak at conferences" and "horror fiction". `/writing/books` is a route no other spec or annotation names. | The annotated routes, coded now (D3)                                                                        |
| C4  | The aside's annotation once said "Press kit becomes an Anchor → /press-kit"; the item's annotation and the footer say Media kit, `/media-kit`.                                                               | "Media kit" → `/media-kit`, as `site.footer.links`                                                          |
| C5  | "Codebar" is capitalised in the bio; Home's logo wall names it "codebar", the organization's own casing.                                                                                                     | As typed in Figma                                                                                           |
| C6  | The European Accessibility Act was a link to the European Commission's page (`catId=1202`).                                                                                                                  | Resolved: plain text, no link. The site links only to Daniel's own work and references (Daniel, 2026-12-11) |

## Token gaps

Nothing here is invented. Where Figma has no token, the code uses a raw content-driven length, as in the Home specs.

1. **Aside width.** Figma's Materials is 320px wide, with no size token. It's `20rem`, a content-driven length like home-shell's token gap 3, until a token exists.
2. **The mark's crop.** D14's `100%` insets and `-70.3% -62.4%` translate are raw percentages of the band and the mark, measured from the desktop frame, like the Hero's `57.87%` panel edge. The mark's size and 3% opacity are BrandMark's existing gaps (home-sections Token gaps 3 and 5).
3. **Accent rule length.** `4rem`, as home-shell's token gap 3.

## Accepted differences

- **The Materials heading at 1440.** "Materials" renders at 32px, PageAside's SectionHeader `Heading size="m"` (the fluid display/m), where the 1440 frame draws 24px, so the description and links sit about 13px lower and the aside's rule runs longer. Every aside is the one PageAside, with one set of styles and no per-page specifics, as Speaking's "What I talk about" is (speaking D16, D19; Daniel, 2026-12-09).
- **The 390 footer's logo.** At 390, SiteFooter stacks the logo mark centred above the quote, where the mobile frame 526:24643 puts the mark beside the quote at the inline start. It's the shell's footer (home-shell, SiteFooter), which this page doesn't change, and the stacked wrap is acceptable (Daniel, 2026-12-08).

## Done when

- The lede renders in display/s through D11's pattern-owned paragraph, with its `TODO`.
- `pnpm dev` shows About on `localhost:3000/about` at 390 and 1440, matching the frames within the content's natural reflow: Materials, then Pronouns and profiles, beside the main column on wide containers and below the bio on narrow ones (D17).
- The nav's About item has `aria-current="page"`.
- `curl localhost:3000/about.md` returns `text/markdown` with the same headings, text and links as the page, absolute, with the emphasis. `/llms.txt` lists `/about.md`. The page's head has the `text/markdown` alternate and the title "About · Daniel Yuschick".
- Both PDFs download from `/daniel-yuschick--design-systems--cv.pdf` and `/daniel-yuschick--design-systems--deck.pdf`, and each link's accessible name ends "(downloads file)".
- Keyboard: every link is reachable in DOM order (intro, bio, Materials, Pronouns and profiles) at both widths, and no focused link is hidden under the sticky header.
- axe reports no violations. The outline is one `h1` and two `h2`s; Materials and Pronouns and profiles are regions named by their headings; the Materials list announces three items.
- In forced colours the accent rule and the Materials separator stay visible, and the BrandMark drops out.
- The gates pass (`pnpm turbo run lint check-types build test`, `pnpm format:check`), with Vitest coverage for the `prose` helper, `formatFileSize`, the About renderer, the registry entry and the downloads test, and a `pattern-reviewer` pass finds no violations of this spec or the standards.
