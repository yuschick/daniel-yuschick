---
page: Home
part: sections
figmaNodes:
  desktop: 340:6542
  mobile: 349:12505
  patterns: 516:9936
---

# Home: the section content

## Purpose

What fills Home's `main`: the Hero, and the content of the seven Sections the shell spec defines. It's the second of two Home specs, and it builds on [`home-shell.md`](home-shell.md), whose decisions D1 to D17 apply here unchanged unless this spec says otherwise.

It also settles the page's **Markdown twin**. Every page URL has a machine-readable version at the same path plus `.md` (`/about` → `/about.md`), and the home page's is `/index.md`. The twin carries the same content as the HTML page, rendered from the same data, and `/llms.txt` lists every twin.

These are app patterns in `apps/portfolio`, not `@dy/react` components (home-shell, Purpose).

## Sources

| What                                       | Figma node                  |
| :----------------------------------------- | :-------------------------- |
| Home, desktop (1440)                       | 340:6542                    |
| Home, mobile (390)                         | 349:12505                   |
| The section patterns (Section)             | 516:9936                    |
| Hero (`width`)                             | 517:15561                   |
| AvailabilityStatus                         | 517:15460                   |
| BrandMark                                  | 517:15489                   |
| LogoWall                                   | 517:15351                   |
| ServiceItem                                | 516:10563                   |
| CaseStudyCard                              | 516:10875                   |
| EventTicket (`width`)                      | 517:13375                   |
| RecentEvents and EventRow                  | 517:14381 and 517:13696     |
| PluginCard                                 | 516:11178                   |
| ArticleCard                                | 516:11446                   |
| ContactRoute                               | 517:12806                   |
| The logo files (white and black, per logo) | "Logos" 344:7595            |
| Daniel's comments on motion and logos      | the annotations on 340:6542 |

As in the shell, Figma's `width=wide|narrow` variants document a layout at each container size and are never props (home-shell D4).

## Decisions

- **D1 · One content source, two renderings.** Everything this spec renders comes from typed content modules in `apps/portfolio/content/`: `site.ts` (the shell's, home-shell D15), `events.ts` (D12) and `home.ts`, which grows from the shell's section headers into the whole page. The page's patterns and its Markdown twin (D9) both read these objects, and neither holds copy of its own, so they can't drift. Interface strings that belong to a pattern stay in the pattern, as in home-shell D15: "Read article", "Recently" and similar are content, not interface, so they live in `home.ts` too, in one exported `labels` object ("Read article", "Read on", "Read the case study", "Recently", "View on GitHub"), which the patterns and the twin both import. The event links' labels ("Get tickets", "Slides", "Visit", "Watch") are shared with the Speaking page, so they live in `events.ts`'s `eventLabels` (speaking D5). "Read on {publication}" is `labels.readOn` followed by the publication's name.
- **D2 · Content is typed per pattern.** Each pattern's props are its content type, exported from its `*.types.ts` and used by `home.ts` (`HeroContent`, `HeroAction`, `BrandLogo`, `Service`, `CaseStudy`, `Talk`, `Appearance` (D12), `Plugin`, `Article` and `ContactRouteContent`, each named in its pattern below). `home.ts` exports `hero` and `sections`, a record whose keys are the shell's section ids, quoted (`sections['good-company']`, `sections.services`, `sections['selected-work']`, `sections.speaking`, `sections['open-source']`, `sections['latest-writing']`, `sections['lets-work-together']`). Each entry keeps the shell's `HomeSection` header fields and adds one typed field for that section's content, so the shell's `homeSections` array is replaced. Dates are ISO 8601 strings (`2026-10-14`), and a sibling utility formats them for display (D7), so the HTML, the `dateTime` attribute and the Markdown all derive from one value.
- **D3 · Rows of like items are lists.** A row of cards, services, events or routes is a `<ul role="list">` with one `<li>` per item, like the footer's links. Card adds no semantics and leaves grouping to its parent (`card/D2`), and a list tells a screen reader how many items there are. So Figma's `Card: as="article"` annotations, which predate Card's D2, don't apply: a card's semantics are its list item and the Heading in `Card.Title`. These lists are rendered by one shared pattern, `ItemList` (below), so the `<ul>` and its `<li>` rules live in a pattern's module, not in `app/` (home-shell D2). LogoWall and RecentEvents render their own lists, which aren't grids. In an `ItemList`, each `<li>` is `display: grid`, so its Card stretches to the row's height (Card sets no block size and relies on its parent's stretch, card spec) and Card's own grid keeps its actions at the block end.
- **D4 · Headings.** The page has one `h1`, the Hero's name (home-shell D7). Each Section's title is its `h2`. Everything titled inside a Section is an `h3`: a service, a case study, the next talk, the "Recently" panel, a plugin, an article and a contact route. Figma annotates "Recently" as `h2`, but it sits inside the Speaking section, so it's an `h3` (A11Y-13). Nothing below `h3` is a heading: an event row's name is text.
- **D5 · Link text and destinations.** Every link follows home-shell D10, with `as={Link}`, and other sites get the trailing `ArrowUpRightIcon`. A link whose visible text repeats on the page with different destinations ("Read the case study", "View on GitHub", "Read article", "Get tickets", "Watch", "Slides", "Visit") gets a unique accessible name too, because a list of links or a screen reader's rotor reads it out of its list item's context (Daniel, 2026-12-08, replacing the earlier reliance on 2.4.4's in-context purpose). The name comes from `linkName({ label, context })` in `patterns/Link/linkName.ts` (with a sibling test), as `aria-label`: the visible text, a colon, then what it points at, such as "Read the case study: Posti", "Read article: {title}", "View on GitHub: {plugin}" and "Get tickets: {event}". The event links' names follow Figma's annotations instead and come from `events.ts` (speaking D5): "Watch {talk} from {event} on YouTube", "Download {talk} slides from {event} (PDF, {size})" and "Visit the {event} website" (a talk given at several events needs its event to be unique). It starts with the visible text, so it still contains it (2.5.3, A11Y-04), and Anchor appends no new-tab or download text over a consumer label (anchor D12), which none of these needs. An `aria-label` rather than visually hidden text, because Anchor's appended hidden text is internal (anchor D12) and `VisuallyHidden` isn't exported from `@dy/react`; exporting it is a core change for its own spec. A repeated text with the same destination ("Let's talk", "Invite me to speak") keeps its plain name (2.4.9). **Icons:** a link's trailing icon comes from `linkIcon({ href, icon })` in `patterns/Link/linkIcon.ts` (with a sibling test). It returns `ArrowUpRightIcon` for another site (`isOtherSite`), nothing for a `mailto:` or a fragment (an href starting with `#`, which includes `PLACEHOLDER_HREF`, D12), and otherwise the `icon` the pattern passes. Its test pins all four cases. `isOtherSite` and its test move from `patterns/SiteFooter/` to `patterns/Link/`, beside `isAppRoute`, and SiteFooter imports it from there. So the pattern states the app-route icon Figma draws, and the href settles the rest (home-shell D10). Every link in this spec that Figma draws with an arrow passes `icon: ArrowRightIcon`: the Hero's actions, "Read the case study", "Read article", the routes' actions, the ticket's actions, "View on GitHub", "Read on {publication}" and "All talks and events". For a link to another site, such as "View on GitHub" or the ticket's actions once their real hrefs exist, the href turns that into `ArrowUpRightIcon`. EventRow's "Watch" and "Slides" take Figma's leading `YoutubeIcon` and `DownloadIcon` instead, since an Anchor has one icon and their names say where they go (speaking D14), and the logo wall has none. Hrefs come from Figma's annotations where they exist. Where they don't, they're listed in Content to confirm, and `home.ts` holds them in one place.
- **D6 · Images.** Photos use `next/image` with static imports from `apps/portfolio/assets/`, which gives their intrinsic size, AVIF and WebP, and a blur placeholder, `placeholder="blur"` (the Home build plan). Each image states `sizes` measured from its layout, since the layouts switch on container width, not the viewport (Daniel, 2026-12-08): the headshot `(width < 26rem) 100vw, 23.125rem`, the stage photo `(width < 47rem) 100vw, (width < 87.5rem) 45vw, 37.5rem` and the plugin covers `(width < 54rem) 100vw, (width < 87.5rem) 45vw, 38.25rem`. `next.config.js` sets `images.formats` to `['image/avif', 'image/webp']` and `images.deviceSizes` to `[640, 750, 828, 1080, 1200, 1280, 1920]`, and source files stay full-quality JPEG or PNG at least twice their largest frame, never pre-converted: the optimiser encodes each width and format from them. No image is absolutely positioned, so none uses `fill` (Daniel, 2026-12-08). A plugin cover is `Card.Media`'s direct child, which Card sizes to the frame with its `objectFit="cover"`; the stage photo stays in flow with `object-fit: cover` (SpeakingContent); the headshot is intrinsic. The Hero's headshot is the page's largest image above the fold, so it takes `loading="eager"` and `fetchPriority="high"` (Next 16's guidance over `preload`). Every other image lazy-loads. Each photo's `alt` is its Figma annotation, held in `home.ts` with the image (A11Y-08). The assets are exported from Figma, never redrawn.
- **D7 · Dates.** `formatDate({ iso, style })` in `apps/portfolio/utils/formatDate.ts`, with a sibling test, builds each string from the date's UTC parts (`getUTCDate`, `getUTCMonth`, `getUTCFullYear`) and a fixed list of English month abbreviations (`Jan` … `Dec`, so September is `Sep`), with no `Intl`, so the server, every client and the test agree. The sibling test pins every style's output:
  - `numeric`: `DD.MM.YYYY`, day and month zero-padded, `14.10.2026` and `05.01.2026` (articles).
  - `medium`: `D Mon YYYY`, unpadded, `26 Nov 2026` and `5 Jan 2026` (event rows).
  - `day` and `monthYear`: `D`, unpadded, and `Mon YYYY`, `29` and `Jan 2027` (the ticket's date stub).

  Each date renders as `Typography as="time"` with `dateTime` set to the ISO value. The one exception is EventTicket's date stub, which splits one date into two styled parts: there a pattern-owned `<time dateTime>` element holds the day, a pattern-owned `<span>` in Figma's display/l (Token gaps 2, the one exception to home-shell D1's text rule), and the month and year as `Typography as="span"`, so the date is one element and is read once.

- **D8 · Motion.** One decorative animation comes from Daniel's comments on 340:6542: the status dot's ring. It runs only under `@media (prefers-reduced-motion: no-preference)` (CSS-03) and is **finite: it ends within 5 seconds**, so it needs no pause control (A11Y-10, 2.2.2). It plays a fixed number of cycles on load, with no delay, and ends in its resting state, which is the same as the reduced-motion rendering. The exact values are in AvailabilityStatus, and the duration is a `calc()` of `--dy-motion-duration-slow` (Token gaps 1). The BrandMark is static: its breathing was removed on every page (Daniel, 2026-12-11).
- **D9 · The Markdown twin.** Every page has a Markdown version at its path plus `.md`, rendered from D1's content:
  - **Route:** one Route Handler, `app/md/[...slug]/route.ts`, serves every twin. A rewrite in `next.config.js` maps `/:path(.+)\\.md` to `/md/:path`, so `/index.md` reaches slug `index` and a later `/about.md` reaches `about`. A registry key is the HTML path without its leading slash (`index` for `/`), and its catch-all segments are the key split on `/`, so `/work/posti.md` is key `work/posti` and segments `['work', 'posti']`. `/md/index` is also reachable directly; it's the same public content, so nothing blocks it, and the response's `Link: <{html URL}>; rel="canonical"` header points to the page. The handler returns `text/markdown; charset=utf-8`. It's static: `generateStaticParams` lists the registry's slugs and `dynamicParams = false`, so any other `.md` path, which reaches the handler only through the rewrite, gets a 404 at request time from the prerendered set.
  - **Registry:** `apps/portfolio/markdown/pages.ts` maps each slug to its HTML path, title and a render function. Adding a page adds one entry. Home is `index` → `/`.
  - **Aliases:** `tsconfig.json` gains `@portfolio-markdown/*` (`./markdown/*`) and `@portfolio-assets/*` (`./assets/*`), beside the shell's three, so the route handlers, the renderers and the content import across folders the same way (FS-06). Vitest already resolves the tsconfig paths.
  - **Tests and images:** `home.ts` imports images, which Next turns into `StaticImageData` (`{ src, width, height, blurDataURL }`). Vite turns them into a URL string. So `vitest.config.mjs` adds a small plugin that resolves image imports to a `StaticImageData`-shaped object with a fixed size, and the renderer tests read `src` as in production. Its `include` and `coverage.include` globs gain `markdown`, next to `content`, `patterns` and `utils`, so the new tests run and report coverage.
  - **Renderers:** `apps/portfolio/markdown/` holds a small set of helpers, each taking one options object (TS-03) and returning a string: `heading({ level, text })`, `paragraph({ text })`, `link({ href, label })`, `list({ items })` (items are already-rendered strings), `image({ alt, src })`, and `escapeMarkdown(text)`, the one single-argument helper and one renderer per page (`home.ts` → `renderHome()`). There's no Markdown library: the output is a handful of block types (D1 forbids hand-written copy, not a hand-written serialiser). Every helper and renderer has a sibling test (FS-05). The home renderer's test checks that every section title, item heading, href, logo name and image alt in `content/home.ts` appears in the output, so a field added to the page but not the twin fails a test.
  - **Shape:** the twin mirrors the page's heading outline (D4): `#` for the Hero's name, `##` per Section, `###` per titled item. Links are absolute (resolved against `site.url`), except `mailto:`, so the file stands on its own. A `PLACEHOLDER_HREF` link (D12) renders as its plain text, with no link, so an agent never follows a filler, and the renderer test skips placeholders when it checks hrefs. Images are `![alt](absolute URL)`. Good company's logos are content (each is a named image), so they render as a list of their names under its `##`, the same strings as their accessible names. Decoration (BrandMark, the brand panel, the status dot, accent rules) has no Markdown. Every other field has one form, so the renderer test can find it: the Hero's eyebrow, availability and lede are paragraphs under `#`, and its actions a list of links. Each service, case study, plugin, article and route is a `###` with its fields as paragraphs (the role, outcomes, downloads and an article's `publication · numeric date`) and its actions as a list of links. The ticket is a `###` (the talk) with `event · location · format` and the `medium` date as paragraphs, then its links ("Get tickets", "Visit"). "Recently" is a `###` whose rows are a list: `event (medium date · location): title`, then the row's links ("Watch", "Slides"). The ticket and row blocks live in `markdown/events.ts`, shared with the Speaking twin (speaking D17). The stage photo and headshot are images where they sit. The shell's navigation and footer aren't repeated in each twin: `/llms.txt` carries the site map.
  - **Discovery:** each page's `metadata.alternates.types` sets `'text/markdown': '/<slug>.md'`, which renders `<link rel="alternate" type="text/markdown">` in the head.
  - **`/llms.txt`:** a Route Handler, `app/llms.txt/route.ts` (`text/plain; charset=utf-8`, static), following the llms.txt convention: `# Daniel Yuschick`, the `site.description` as a blockquote, then a `## Pages` list with one link per registry entry to its twin, each with its title. It reads `site.ts` and the registry, so it grows with the site.
  - **Not now:** serving Markdown from the canonical URL by `Accept: text/markdown` (Next's content-negotiation recipe). The `.md` URL is the contract. The handler can take that rewrite later without changes.
- **D10 · Server only.** Every pattern in this spec is a Server Component. None of them needs state, effects or browser APIs: the animations are CSS, and the links are the shell's `Link` adapter.
- **D11 · Section renders the brand mark.** A Section with `background="brand"` renders a `BrandMark` behind its content, in the decoration wrapper BrandMark's Placement describes, so Speaking and Let's work together get it without a new prop. This amends the shell's Section, which deferred the mark to this spec. The Hero renders its own. In Figma, only the Hero uses the BrandMark component: the shell's Section component still draws its own "Initials (decorative)" layer, because swapping it would reset every instance's sizing. The code has one BrandMark for all three.
- **D12 · Events have one source.** `apps/portfolio/content/events.ts` holds every speaking appearance, and every page that shows an event (Home now, the Speaking page later) derives from it:
  - `talks`: a record keyed by talk id, each a `Talk` (`title`, `summary?`). A talk given at several events is written once. `summary` is optional until each talk has an abstract (`brain/speaking/talks.md` has one only for The Shopping Dead), and the ticket and the twin leave it out when it's missing.
  - `appearances`: an `Appearance[]`, each `{ id, talkId, date, format, event: { name, location, country?, href? }, ticketsHref?, slides?: { href, size }, videoHref?, image?: { src, alt } }` (`country` and `slides` from speaking D3 and D6), where `date` is an ISO date (D2) and `format` is `'Talk' | 'Workshop' | 'MC'` (the catalog's roles), shown as written. The links and photo belong to one appearance, and the talk's details come from `talks` through `talkId`.
  - `now` is a `Date`, and each appearance's ISO date is compared by UTC calendar day. `getUpcoming({ now })` returns `Appearance | undefined`: the earliest appearance on or after today, so a talk is upcoming through its own day. `getRecent({ now, count })` returns up to `count` appearances before today, newest first. The Speaking page adds `listUpcoming`, `groupPastByYear` and `getSpeakingStats` beside them (speaking D2, D13, D15), and `BUILD_DATE` moves here (speaking D18). When there's no upcoming appearance, the Speaking section leaves out the EventTicket, and the twin leaves out its entry. `events.ts` has a sibling test. Home calls them with the build date, so a rebuild moves the ticket and the rows on: the site is static, as `home-shell` D17's copyright year is.
  - Home holds no event content: `sections.speaking` takes the upcoming appearance, the three recent ones and the stage photo (`image` of the Converge 2026 appearance) from `events.ts`.
  - **Missing links:** an appearance's links (`event.href`, `ticketsHref`, `slides`, `videoHref`) are left out until the real ones exist, and the page and the twin render nothing for a missing one: no link, and no filler (Daniel, 2026-12-08, replacing the earlier `PLACEHOLDER_HREF` fillers). The events test checks that no appearance uses `PLACEHOLDER_HREF`. The constant (`'#'`) stays in `events.ts` for the twin's link helper (D9).

## Patterns

Each pattern follows home-shell D1 to D3: a folder in `apps/portfolio/patterns/`, a module CSS file in `@layer dy.react`, layout through the global compositions joined with `cx`, and its Props list as its whole API. The compositions' settings (`--stack-space`, `--cluster-space` and the rest) are registered with `@property` as `inherits: false`, so a nested stack or cluster that sets nothing falls back to its default instead of taking an ancestor's (Section's `2xl` stack otherwise spaced every card's content at `2xl`). Where this spec gives no gap, the build uses Figma's. The thresholds and minimum widths below are Figma's starting points. The build measures each against the longest content and records the final raw `rem` here (home-shell D4).

### ItemList

The list every row of like items uses (D3).

- **Props:** `minItemSize: 'narrow' | 'medium' | 'wide'`, the smallest readable width of one item (`16rem`, `18rem` and `24rem`, final: they reproduce Figma's columns at 1440 and one column at 390), and `space?: 'l' | '2xl'`, default `l`, the gap token. `children`: the `<li>` elements, one per item, which the page renders around each item pattern with a stable `key`.
- **Element:** `<ul role="list" className={cx('grid', styles.list)}>`, setting `--grid-min` from `minItemSize` and `--grid-space` from `space` (`--dy-space-l` or `--dy-space-2xl`). The reset removes markers from `role="list"`, as in the footer.
- **Items:** its module styles `.list > li` as `display: grid`, so a Card fills the row's height (D3).

### Hero

The page's introduction and its `h1`. It isn't a Section: it has no `h2`, no header and no `aria-labelledby` band.

- **Element:** a `<div className="full-bleed">` in `main`, before the first Section. Its block padding is `--dy-space-layout-section-block` at both ends.
- **Props:** `hero: HeroContent` (`eyebrow`, `name`, `availability`, `lede`, `actions`, `headshot`).
- **Decoration:** the "Breakout background" sits behind the content: a `BrandMark`, and the brand panel, a diagonal `--dy-color-surface-brand` shape inside the decoration wrapper (BrandMark's Placement). It spans the band's full block size, with `position: absolute` and `inset: 0` inside the full-bleed decoration wrapper, so it reaches the viewport's inline end, and its diagonal edge parallel to the mark's slashes at any band height: `transform: skewX(-18.2deg)`, the slashes' angle (`atan(362.6 / 1102.9)`), pivoting at mid-height, where the edge sits at Figma's 57.87% of the band (`inset: 0 -50% 0 57.87%`, the overshoot clipped by the band). Percentages of both axes, as a `clip-path` would use, change the angle with the band's height (Daniel, 2026-12-08). It shows only in the row layout. In the column layout it's `display: none`, as in Figma's narrow Hero, where the panel sits entirely outside the frame. The copy, including the `intent="brand"` eyebrow, always sits on `--dy-color-surface-page`, so Typography's rule that `brand` isn't for brand surfaces holds, and its contrast is the token build's page pair. The panel never changes the content's layout. In forced colours it's dropped (`forced-color-adjust` default), which is fine for decoration.
- **Layout:** the Hero's root is the full-bleed subgrid, so it can't be a size container: size containment stops an element being a subgrid. Its one child, a frame in the content column, has `container-type: inline-size` and holds the brand panel's decoration wrapper and the content. A size container isn't a containing block for absolute descendants, so that wrapper still covers the whole band. The mark's wrapper is the root's own grid child, before the frame (BrandMark's Placement). The content is a flex row of the copy (`flex: 0 1 41.25rem`) and the headshot (`flex: 0 1 23.125rem`), Figma's 660px and 370px, with gap `--dy-space-l`, `justify-content: space-between` and `align-items: center`, so the copy never runs onto the panel. It becomes a column below a `48rem` container (`@container`). The same query hides the brand panel, so the layout and the panel switch together, which a `switcher` couldn't express (home-shell D4 allows the query). In the column the headshot follows the copy, as in Figma's mobile frame.
- **Copy:** a `stack` with `--stack-space: var(--dy-space-l)`:
  1. **Eyebrow:** `Typography size="s" weight="strong" casing="uppercase" intent="brand"`. The source text is sentence case, "Design systems lead / architect / engineer", and CSS uppercases it (A11Y-15).
  2. **Name:** `Heading as="h1" size="xl" intent="strong"`, "Daniel Yuschick" (Figma's Heading `size=xl` in both variants).
  3. **Rule:** the same `aria-hidden` accent rule as SectionHeader's.
  4. **Availability:** an `AvailabilityStatus`.
  5. **Lede:** `Typography size="l"`, "I turn design intent into accessible, AI-ready design systems that teams actually want to use."
  6. **Actions:** a `cluster` with `--cluster-space: var(--dy-space-m)`, which in the column (below the `48rem` container) becomes a column whose actions span the full width, as in Figma's 390 frame (`--cluster-align: stretch`, `flex-direction: column`; Daniel, 2026-12-08), holding `hero.actions`, a `[HeroAction, HeroAction]` tuple where `HeroAction` is the shell's `SiteLink`. The Hero, not the content, sets each one's appearance by position:
     - "Let's talk": `Anchor variant="filled" intent="brand" size="m"` to `CONTACT_HREF`, the header CTA's destination, so one label has one destination (C1). Its icon is `linkIcon({ href, icon: ArrowRightIcon })` (D5): none while `CONTACT_HREF` is a `mailto:`, and the arrow once it's `/contact`.
     - "Book me to speak": `Anchor variant="outlined" intent="strong" size="m"` with `iconTrailing={linkIcon({ href, icon: ArrowRightIcon })}`, to `/speaking#invite` (C1). It 404s until the Speaking page exists, like the nav routes.
- **Headshot:** `next/image` from `assets/daniel-yuschick--official.*`, `alt="Daniel Yuschick headshot, smiling at the camera with a rhubarb wallpaper in the background."`, eager and high priority (D6), with `--dy-border-radius-rounded-container`. It keeps its intrinsic aspect ratio (`inline-size: 100%`, `block-size: auto`) inside a wrapper whose `max-inline-size` is `23.125rem`, Figma's 370px.

### AvailabilityStatus

A status dot and one line of text.

- **Props:** `label: string`.
- **Anatomy:** a flex row that doesn't wrap (`gap: var(--dy-space-xs)`, `align-items: center`), not a `cluster`, holding an `aria-hidden` `<span>` dot and `Typography size="s" weight="strong" casing="uppercase"`. The dot is decorative: the text says the status (A11Y-08), so the colour carries no meaning on its own. On a narrow screen the text wraps beside the dot, which stays to its left, centred on the text's block (Figma 349:12505, Daniel, 2026-12-08).
- **Dot:** `inline-size` and `block-size` `var(--dy-space-xs)`, `border-radius: var(--dy-border-radius-circle)`, `background-color: var(--dy-color-surface-positive-strong)`. In forced colours it's `CanvasText` with `forced-color-adjust: none`, so it doesn't vanish (CSS-08).
- **Ring (D8):** a `::after` the dot's size, with `outline: var(--dy-border-width-default) solid` in the dot's colour and no offset, animated from `opacity: 1; scale: 1` to `opacity: 0; scale: 2.25`. That's Daniel's comment (an outline growing from the dot's edge to 5px outside it) without raw `px` offsets, which the shared Stylelint config disallows on `outline-*` (CSS-07). On the `0.5rem` dot (`--dy-space-xs`), `2.25` puts the ring 5px out, written as one shorthand (CSS-14): `animation: availability-ring calc(var(--dy-motion-duration-slow) * 3) var(--dy-motion-easing-exit) 3 forwards`, 1.65s a cycle and 4.95s in all, ending at `opacity: 0`. The base `::after` is `opacity: 0`, and only the `no-preference` block adds the animation, so with reduced motion there's no ring.
- **Text:** "Open to design systems roles · Helsinki / remote", from `home.ts`.

### BrandMark

The oversized initials behind the Hero and the brand Sections. Decoration only.

- **Props:** none.
- **Asset:** the initials, exported from Figma's "Logo Initials" (340:6552) as `apps/portfolio/assets/daniel-yuschick--logo--mark.svg`. Like the site icons (home-shell D17), an exported asset can't read a token, so it's re-exported when the mark changes.
- **Rendering:** an `aria-hidden` `<span>` whose `mask-image` is the asset and whose `background-color` is `var(--dy-color-surface-inverse)` (the Figma layer's variable) at `opacity: 0.03` (Token gaps 5). At 3% it's a tint of whatever fill it sits on, page or brand, and as decoration it has no contrast requirement. Its parent places it (Placement, below), and within that area it's centred on both axes (`inset-block-start` and `inset-inline-start` at `50%`, `translate: -50% -50%`) at Figma's size, 1067 × 1744px at every width: `block-size: 109rem` and `aspect-ratio: 1067 / 1744`, a raw decoration length (Token gaps 3). It bleeds past the band's edges, which clip it (Daniel, 2026-12-08, replacing the earlier inline-start, 120% placement). In forced colours it's `display: none`: decoration only (CSS-08).
- **Placement:** the parent (a brand Section or the Hero) is the full-bleed grid and has `position: relative` and `overflow: clip` (the site-wide preference). Its decoration is one `aria-hidden` wrapper, the first child, with `position: absolute`, `inset: 0`, `grid-column: full` and `grid-row: auto`. For an absolute grid child, `auto` is the padding edge, so the wrapper covers the band's block padding too; `1 / -1` would start at the content edge, with no explicit rows. The Hero splits its decoration into two wrappers. The mark's is the root's absolute grid child, spanning `content`, and comes first. The brand panel's sits inside the frame (Hero, Layout), so the frame's container query can hide it, and with the root as its containing block it covers the whole band; being later in the DOM, it paints above the mark and covers its fourth slash, as in Figma. Because the mark's wrapper spans `content`, the mark's inline start is the content column's, with no bleed past it, and it stays vertically centred. BrandMark reads `--brand-mark-inset-inline-start` (default `50%`) and `--brand-mark-translate` (default `-50% -50%`), which the Hero's mark wrapper sets to `0` and `0 -50%` (Daniel, 2026-12-08). That overrides the `.full-bleed > *` content-column rule, because the patterns' `dy.react` layer comes after the compositions' `dy.base`, and an absolute grid child's containing block is the area it names. Being absolute, it adds no grid row. Content follows it in DOM order and is painted above it (`isolation: isolate` on the parent, the decoration at `z-index: -1`, so no layer number competes with the header's).
- **Motion (D8):** none. The mark is static at every motion preference (Daniel, 2026-12-11).

### LogoWall

Good company's content: the companies, events and publications Daniel has worked with, spoken at or written for.

- **Props:** `logos: BrandLogo[]`, where `BrandLogo` is `{ name: string; src: StaticImageData; }`.
- **Anatomy:** a `<ul role="list">` that's a `cluster` (`--cluster-space: var(--dy-space-xl)`, `--cluster-justify: center`). Each `<li>` holds one logo.
- **Logo:** a `<span role="img">` whose `aria-label` is the organisation's `name` alone ("Posti", "OP Pohjola"). The section's heading and description already say what the logos are, so "logo" and the lockup add nothing a listener needs (W3C's images tutorial, logos; Daniel, 2026-12-07, replacing the earlier "[Company Name] [wordmark / mark] logo." annotation). Its `mask-image` is the logo's single-colour file, and its `background-color` is `var(--dy-color-text-strong)`. So one asset serves dark, light and forced colours: in forced colours it's `CanvasText` with `forced-color-adjust: none` (CSS-08, Daniel's comment). It sets `print-color-adjust: exact`, so the fill, a background, still prints (Daniel, 2026-12-08). Its size is a shared block size and the file's aspect ratio, set through custom properties from `src`'s dimensions. The block size is fluid, `clamp(1.5rem, 1.2446rem + 1.0476vi, 2.1875rem)`: Figma's 24px at 390 to 35px at 1440, computed as the layout tokens' 390→1440 clamps are.
- **Assets:** in `apps/portfolio/assets/logos/`, and only their alpha is used, so a file's format doesn't change the pattern. Where an organisation publishes vector artwork, the logo is an SVG exported from Figma's "Logos · SVG" frame (518:17416): its own artwork, one flattened single-colour path, knockouts as real holes, coordinates rounded to 0.01px (codebar, Converge (artwork Daniel supplied, 2026-12-09), CSS-Tricks, Hive Helsinki, LogRocket, OP, Posti, Smashing Magazine, TEDI, zeroheight). The rest stay the white PNGs from the "Logos" frame until their organisers supply vectors: axe-con (its only published SVG carries the year; the PNG is the official artwork its organisers sent, 2026-12-08), Into Design Systems and NDC (Daniel, 2026-12-08). Logos are never traced or redrawn. `assets/logos/logos.d.ts` types the SVG imports as `StaticImageData`, since Next types `*.svg` as `any`.
- **Logos (`home.ts`):** axe-con, codebar, Converge, CSS-Tricks, Hive Helsinki, Into Design Systems, LogRocket, NDC Conferences, OP Pohjola, Posti, Smashing Magazine, TEDI, zeroheight.

### ServiceItem

One way to work together.

- **Props:** `title: string`, `description: string`.
- **Anatomy:** the list item's content: a flex row with gap `--dy-space-l` holding the accent bar and a `stack` (`--stack-space: var(--dy-space-s)`):
  - **Accent bar:** an `aria-hidden` `<span>` with `border-inline-start: var(--dy-border-width-strong) solid var(--dy-color-border-attention)`, the gold Figma's bar fills with (`surface/attention/strong`, the same value; Daniel, 2026-12-08), a border so it stays visible in forced colours (as SectionHeader's rule). It stretches to the item's height (`align-self: stretch`).
  - `Heading as="h3" size="xs" intent="strong"` and `Typography size="m"`.
- **List (Services):** `ItemList minItemSize="narrow" space="2xl"`.
- **Items (`home.ts`):** Design System Leadership; Design System Architecture & Engineering; Speaking, Workshops & Coaching, with Figma's descriptions.

### CaseStudyCard

A system Daniel led.

- **Props:** `caseStudy: CaseStudy` (`organisation`, `role`, `summary`, `outcomes`, `href`).
- **Anatomy:** a `Card` with no media:
  - `Card.Title`: a `stack` (`--stack-space: var(--dy-space-2xs)`) of `Heading as="h3" size="s" intent="strong"` (the organisation) and `Typography size="s" weight="strong" intent="brand"` (the role).
  - `Card.Content`: a `stack` of `Typography size="m"` (the summary) and `Typography size="s" intent="highlight"` (the outcomes).
  - `Card.Actions`: "Read the case study", `Anchor variant="inline" intent="brand"` with `iconTrailing={linkIcon({ href, icon: ArrowRightIcon })}` (D5), to the case study's href.
- **List (Selected work):** `ItemList minItemSize="wide"`.
- **Items:** Posti (Design System Lead) → `/work/posti`; OP Pohjola (Lead Design System Engineer) → `/work/op-pohjola`. Like the nav routes, they 404 until those pages exist.

### EventTicket

The next talk, as a ticket. One pattern for Home and the Speaking page, as Figma's EventTicket 517:13375 draws it (speaking D13, which this section summarises).

- **Props:** `appearance: Appearance` and `talk: Talk` (D12), from `getUpcoming`. "Get tickets" goes to `ticketsHref` and "Visit" to `event.href`, each rendered only when its href exists (D12). With neither, the ticket leaves out its actions cell.
- **Anatomy:** a wrapper with `--dy-color-surface-sunken`, `--dy-border-radius-rounded-container` and a `--dy-border-width-default` `transparent` border, which forced colours paints (CSS-08), holding a row of three cells, each padded `--dy-space-xl`, which becomes a column below about `44rem` (`@container`, on an outer wrapper with `container-type: inline-size`, since an element can't answer its own query, as in SiteFooter). Only the date stub is divided from the rest, by a `--dy-border-width-default` dashed `--dy-color-border-default` border: inline-end in the row, block-end in the column.
  1. **Date stub:** `flex: 0 0 12.5rem` in the row. One `<time dateTime>` the pattern owns (home-shell D1's wrapper), a `stack` holding the day (`formatDate` `day`, the "29", a pattern-owned `<span>` in Figma's display/l, Token gaps 2) and the month and year (`formatDate` `monthYear`, `size="m" weight="strong" casing="uppercase" intent="brand"`), centred at every width. One element, so the date is read once.
  2. **Event:** `flex: 1 1 0`, a `stack` of `Typography size="s" weight="strong" casing="uppercase" intent="subtle"` ("NDC London · London, UK · Talk"), `Heading as="h3" size="s" intent="strong"` (the talk's title) and `Typography size="m"` (the summary).
  3. **Actions:** `flex: none`, a `stack` (`--stack-space: var(--dy-space-s)`) of "Get tickets" (`Anchor variant="outlined" intent="brand" size="m"`, named `linkName({ label, context: event.name })`) and "Visit" (`Anchor variant="inline" intent="subtle"`, named "Visit the {event} website", speaking D5), at the inline end in the row and centred in the column, each at its own width (Figma's narrow variant). Both are other sites, so they get `ArrowUpRightIcon` (D5).
- The ticket isn't in a list on Home: there's one.

### RecentEvents and EventRow

The Speaking section's "Recently" panel, beside a stage photo. The Speaking page renders one RecentEvents per year (speaking D15).

- **Layout (Speaking):** a `SpeakingContent` pattern (props `upcoming?`, `recent`, `recentAction`, `stagePhoto`, from `sections.speaking`) owns it, since `app/` holds no styles (home-shell D2): a `stack` (`--stack-space: var(--dy-space-2xl)`, Figma's 48px) holding the EventTicket, when there's an upcoming appearance, then a `switcher` of the stage photo and RecentEvents (`--switcher-threshold: 48rem`).
- **Stage photo:** `next/image` from the Converge 2026 appearance's `image` in `events.ts` (D12), its file in `assets/events/`, with the annotated alt ("Daniel Yuschick speaking on stage at Zeroheight's Converge conference in October 2026. …"), lazy, in flow with `object-fit: cover` (no `fill`, so nothing is absolutely positioned; Daniel, 2026-12-08), inside a grid wrapper with `--dy-border-radius-rounded-container` and `overflow: clip`. Beside RecentEvents the wrapper stretches to the panel's height (the switcher's stretch) with `min-block-size: 16rem`, and the image's `block-size: 0` with `min-block-size: 100%` keeps its own height out of the row while filling the frame; stacked, the image takes its natural height at full width.
- **RecentEvents props:** `appearances: { appearance: Appearance; talk: Talk }[]` (D12, from `getRecent({ now, count: 3 })`), `title: string` (`labels.recently`) and `action?: SectionAction` ("All talks and events" → `/speaking`).
- **RecentEvents anatomy:** a surface (`--dy-color-surface-sunken`, as in Figma, the container radius, padding `--dy-space-xl`) that's a `stack` (`--stack-space: var(--dy-space-s)`, Figma 517:14381) holding a header row (a `cluster` with `--cluster-justify: space-between`): `Heading as="h3" size="m" intent="strong"` (the `title`, D4) and the action, when there is one, as SectionHeader's `link` Anchor; then a `<ul role="list">` with one `EventRow` per item, separated by `--dy-color-border-subtle` block borders between rows, never after the last.
- **EventRow props:** `appearance: Appearance` and `talk: Talk` (D12).
- **EventRow anatomy** (Figma 517:13696, speaking D14): its `<li>` (RecentEvents' list item, which EventRow renders as its root) has `container-type: inline-size`, is padded `--dy-space-l` on the block axis, and holds a flex row with gap `--dy-space-xl` and `align-items: center`, that becomes a column (same gap, children at the full width) below about `32rem`, of: the event (`flex: 0 0 12.5rem` in the row), a `stack` with `Typography size="l" weight="strong" intent="strong"` (the event) and `Typography size="s" intent="subtle"` (`formatDate` `medium` · location); `Typography size="l"` (the talk's title, `flex: 1 1 0`); and a `cluster` (`--cluster-space: var(--dy-space-s)`) of the links, "Watch" (`iconLeading={YoutubeIcon}`) then "Slides" (`iconLeading={DownloadIcon}`, `download`), each an `Anchor variant="outlined" intent="subtle" size="s"`, rendered only when its data exists (D12) and named as D5 says. In the column the links stack, each at the full width.

### PluginCard

An open-source Stylelint plugin.

- **Props:** `plugin: Plugin` (`name`, `downloads`, `description`, `href`, `cover`).
- **Anatomy:** a `Card` with `Card.Media` (`objectFit="cover"`) holding the cover via `next/image`, then `Card.Title` (`Heading as="h3" size="s" intent="strong"`), `Card.Content` (`Typography size="s" weight="strong" intent="highlight"` for the downloads, then `Typography size="m"`), and `Card.Actions` ("View on GitHub", inline brand Anchor, another site).
- **Cover:** `next/image` without `fill`, as `Card.Media`'s direct child, so Card's own rule gives it the frame's full size and `object-fit: cover` in flow, with no wrapper and no pattern styles (D6; Daniel, 2026-12-08).
- **Cover alt:** each cover is the plugin's name set as a logo ("Logical CSS / Stylelint Plugin"), which the heading repeats, so it's `alt=""` (decorative, A11Y-08), and there's no alt field.
- **List (Open source):** `ItemList minItemSize="wide"`.
- **Items:** Stylelint Logical CSS Plugin (169k+ weekly npm downloads) → `https://github.com/yuschick/stylelint-plugin-logical-css`; Stylelint Defensive CSS Plugin (17k+) → `https://github.com/yuschick/stylelint-plugin-defensive-css`.

### ArticleCard

One article.

- **Props:** `article: Article` (`publication`, `date`, `title`, `summary`, `href`, `publicationHref`).
- **Anatomy:** a `Card` with no media:
  - `Card.Title`: a `stack` (`--stack-space: var(--dy-space-xs)`) holding a `cluster` (`--cluster-justify: space-between`) of `Typography size="s" weight="strong" casing="uppercase" intent="brand"` (the publication) and the date (`formatDate` `numeric`, `Typography as="time" size="s" intent="subtle"`), then `Heading as="h3" size="s" intent="strong"`.
  - `Card.Content`: `Typography size="m"`.
  - `Card.Actions`: a `stack` (`--stack-space: var(--dy-space-s)`, Figma's 12px) of "Read article" (`Anchor variant="inline" intent="brand"`, this site's copy) and "Read on {publication}" (`Anchor variant="inline" intent="subtle"`, as in Figma, so the publication's link reads as secondary; Daniel, 2026-12-08).
- **List (Latest writing):** `ItemList minItemSize="medium"`.
- **Items:** from `brain/writing/articles.md`: zeroheight (2026-10-14), Smashing Magazine (2024-05-24) and LogRocket (2023-05-31), with Figma's titles and summaries.

### ContactRoute

One way to get in touch.

- **Props:** `route: ContactRouteContent` (`icon: IconComponent`, `title`, `description`, `actions: SiteLink[]`, one or two).
- **Anatomy:** a `Card` with no media: `Card.Title` holds a `stack` (`--stack-space: var(--dy-space-s)`) of an `Icon` (`size="m"`, decorative, A11Y-08) and `Heading as="h3" size="s" intent="strong"`; `Card.Content` holds `Typography size="m"`; `Card.Actions` holds a `cluster` of the actions, inside a wrapper with `container-type: inline-size`: below a `20rem` container, where Figma's 276px card stacks them, the cluster becomes a column whose actions span the card's full width (Daniel, 2026-12-08). The first is `Anchor variant="filled" intent="brand" size="s"`, and a second is `variant="outlined" intent="strong" size="s"`, as in Figma. Its height follows D3's rule for Card lists.
- **List (Let's work together):** `ItemList minItemSize="medium"`.
- **Items:**
  - Design systems work (`LaptopIcon`): "Email me" → `CONTACT_HREF`; "Book an intro call" → `https://cal.com/daniel-yuschick-frzuw9/30min`.
  - Speaking (`MicIcon`): "Invite me to speak" → `CONTACT_HREF`.
  - Writing (`PencilIcon`): "Pitch an article" → `CONTACT_HREF`.

### The page

`app/page.tsx` renders the Hero, then each Section with its content as `children`, in `home.ts` order. It's explicit per section: one `<Section {...header}>` element per entry of `sections`, each wrapping its own content pattern, which replaces the shell's map over `homeSections`, so each section's content is typed. `export const metadata` sets the twin's alternate (D9).

## Content to confirm

`home.ts` holds every value below in one place. The build uses the stand-in shown, and Daniel can correct any of them in the spec PR's review.

| #   | What                                                                                                                                                                                                                                                                                                                                                                          | Stand-in                                                                                                 |
| :-- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------- |
| C1  | The Hero's CTA hrefs differ between the frames. Desktop: "Let's talk" → Cal.com and "Book me to speak" → `/contact`. Mobile: "Let's talk" → `/contact` and "Book me to speak" → `/speaking#invite`. The header's "Let's talk" goes to email (home-shell), so on desktop the same text has two destinations.                                                                   | Mobile's, which match the header: "Let's talk" → `CONTACT_HREF`, "Book me to speak" → `/speaking#invite` |
| C2  | The SectionHeader action "See how I work" has no annotated href.                                                                                                                                                                                                                                                                                                              | `/about`, as in the shell                                                                                |
| C4  | `events.ts` starts from Figma's rows: "Recently" lists Kesko Design System Monthly (26 Nov 2026) and TEDI Community Day (12 Nov 2026), which `brain/speaking/talks.md` doesn't have, and the Turku ❤️ Frontend talk is titled "Raiders of the Lost Colors: An Accessibility Adventure", where the catalog has "Accessibility Adventures: Lost Secrets of Forced Colors Mode". | Figma's rows as drawn; event links are left out until they exist (D12)                                   |
| C6  | Whether "Read article" goes to an on-site copy (`/writing/<slug>`) or is the same link as "Read on {publication}".                                                                                                                                                                                                                                                            | `/writing/<slug>`, matching the nav's Writing route                                                      |
| C7  | The npm download counts are static copy. The talk, event and country counts derive from `events.ts` through `getSpeakingStats` (speaking D2): talks are appearances, events are unique event names (NDC Oslo 2025 and 2026 are one event), as Tejas Kumar counts them (Daniel, 2026-12-08).                                                                                   | The counts derived; the download counts as in Figma, updated by hand                                     |

## Token gaps

Nothing here is invented. Where Figma has no token, the code uses the nearest token or leaves the effect out.

1. **Animation length (D8).** There's no duration for a slow ambient cycle. The ring is 3 × 3 × `--dy-motion-duration-slow` (4.95s), under A11Y-10's 5s. If the token changes, the build re-checks the totals. A dedicated token would replace the `calc()`s.
2. **Display figure.** The ticket's day ("29") is Figma's `display/l` styled text, not a Heading: it's a figure (D4), and Heading renders only `h1` to `h6`. Typography's sizes stop at `xl`, so the day is a pattern-owned `<span>` inside the ticket's `<time>`, set with Heading's display/l tokens (`--dy-font-size-display-l`, `--dy-font-weight-bold`, `--dy-font-family-heading`, `--dy-font-line-height-none`, `--dy-font-letter-spacing-tight`) and `--dy-color-text-strong`. It's the one exception to home-shell D1's every-glyph-is-Typography rule (Daniel, 2026-12-08), removed once a `/spec typography` adds display sizes to Typography.
3. **Accent rule and bar lengths.** Raw `rem` lengths, as in home-shell's token gap 3.
4. **Logo block size.** A shared raw `rem` block size for the wall's logos, measured from Figma; content-driven, like home-shell D4's thresholds.
5. **BrandMark opacity.** Figma draws the mark at 3% opacity, and there's no opacity token. The mark's colour is `--dy-color-surface-inverse`, as in Figma, with `opacity: 0.03` as the one raw value, until a token exists.

## Done when

- `pnpm dev` shows Home on `localhost:3000` with the Hero and all seven Sections' content, at 390 and 1440, matching Figma's frames within the content's natural reflow.
- `curl localhost:3000/index.md` returns `text/markdown` with the same headings, text and links as the page, and `/nope.md` is a 404. `/llms.txt` lists `/index.md`. The page's head has the `text/markdown` alternate.
- Keyboard: every link is reachable in visual order, and focus is never hidden under the sticky header.
- axe reports no violations. The outline is one `h1`, seven `h2`s and `h3`s only beneath them (D4). Every list announces its count.
- In forced colours the logos, the dot, the accent rules and bars, and the ticket's borders stay visible, and the BrandMark and brand panel drop out.
- With `prefers-reduced-motion: reduce` nothing moves, and with `no-preference` the status dot's ring stops within 5s.
- The gates pass (`pnpm turbo run lint check-types build test`, `pnpm format:check`), with Vitest coverage for `formatDate`, the Markdown helpers, the home renderer and the registry, and a `pattern-reviewer` pass finds no violations of this spec or the standards.
