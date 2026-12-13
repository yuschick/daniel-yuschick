---
page: Speaking
route: /speaking
figmaNodes:
  desktop: 533:25409
  mobile: 533:25528
---

# Speaking

## Purpose

The Speaking page: how Daniel speaks and what about, the counts of where he has spoken, a way to book him, the next talk and every past one. It sits in the shell [`home-shell.md`](home-shell.md) defines, follows the content, events and Markdown conventions of [`home-sections.md`](home-sections.md), and shares About's band and brand mark with [`about.md`](about.md). Their decisions (home-shell D1 to D17, home-sections D1 to D12, about D1 to D16) apply here unchanged unless this spec says otherwise.

It also lifts three pieces out of About and Home so both pages render them from one place: the page's `<main>` band and its brand mark (PageMain, D8), the intro heading block (PageIntro, D9), and the event patterns, which change for both pages as Figma now draws them (D13 to D15). Where this spec changes Home, `home-sections.md` is amended to match, and where it changes About, `about.md` is.

These are app patterns in `apps/portfolio`, not `@dy/react` components (home-shell, Purpose).

## Sources

| What                                | Figma node                                                                            |
| :---------------------------------- | :------------------------------------------------------------------------------------ |
| Speaking, desktop (1440)            | 533:25409                                                                             |
| Speaking, mobile (390)              | 533:25528                                                                             |
| PageMain                            | 536:25890 (instances 536:25891 at 1440, 536:34136 at 390)                             |
| Stats                               | 533:25289                                                                             |
| EventTicket (`width`)               | 517:13375                                                                             |
| EventRow (`width`)                  | 517:13696                                                                             |
| RecentEvents (`width`)              | 517:14381                                                                             |
| Section, SectionHeader, ServiceItem | 497:2624, 497:2573, 516:10563                                                         |
| PageAside (`width`)                 | 542:47013 (`wide` 542:46987, `narrow` 542:47000)                                      |
| Daniel's annotations on the frames  | PageMain, Stats, Topics (ul), Invite's ask, Upcoming, each year, Visit, Watch, Slides |

As in the Home and About specs, Figma's `width=wide|narrow` variants document a layout at each container size and are never props (home-shell D4). Every string below is Figma's, verbatim, from Daniel's copy pass on both frames (2026-12-09).

## Decisions

- **D1 · One content source, two renderings.** Everything the page shows comes from typed content modules: `content/events.ts` (every appearance, the stats and the event link labels, D2 to D5) and a new `content/speaking.ts`, which holds the page's own copy and derives the rest from `events.ts`. The page and its Markdown twin (D17) both read them, and neither holds copy or event data of its own (home-sections D1, about D1). `speaking.ts` exports one `speaking` object, `satisfies SpeakingPageContent`:

  ```ts
  export interface SpeakingPageContent {
    intro: PageIntroContent & { pitch: ProseParagraph[] };
    invite: SiteLink; // the call to action under the intro (D20)
    pastEvents: HomeSection & { years: AppearanceYear[] };
    stats: Stat[];
    topics: {
      description: string;
      id: string;
      title: string;
      topics: Service[];
    };
    upcoming: HomeSection & { appearances: AppearanceWithTalk[] };
  }
  ```

  `PageIntroContent` comes from PageIntro (D9), `ProseParagraph` from Prose (about D2), `Service` from ServiceItem, `Stat` from Stats, and `HomeSection`, `AppearanceWithTalk` and `AppearanceYear` from `home.ts` and `events.ts`. The page's `<title>` reads the registry's title, "Speaking" (D17), as About's does (about D1).

- **D2 · The stats are derived, never typed.** One function, `getSpeakingStats({ now })` in `content/events.ts`, counts the appearances before `now`'s UTC day, the same past set `getRecent` reads (home-sections D12), and returns `{ appearances, countries, events, since }`:
  - `appearances`: every past appearance, whatever its `format`, so a talk, a workshop and an MC slot each count once (Daniel, 2026-12-09). The page labels it "Talks", as Figma and Home do.
  - `events`: the distinct `event.name`s, so every edition of a series counts once (NDC Oslo 2025 and 2026 are one event), as home-sections C7 records (Daniel, 2026-12-08). Names are compared exactly, so "RenderCon" and "RenderCon Nairobi" are two events (Content to confirm C3).
  - `countries`: the distinct `event.country` codes (D3). An appearance with no country, a virtual or remote one, adds none.
  - `since`: the UTC year of the earliest past appearance.

  `events.test.ts` pins each count against a fixed `now` (on 2026-12-09: 46 appearances, 25 events, 11 countries, since 2023, once Daniel's three earlier 2023 meetup talks were added from his Meetabit profile on 2026-12-12; 43 before) and checks that an appearance on `now`'s day isn't counted, that the MC counts, and that virtual and remote appearances add no country. **Home uses the same function:** `sections.speaking.description` in `home.ts` becomes `` `${stats.appearances} talks at ${stats.events} events in ${stats.countries} countries since ${stats.since}, on accessibility and design systems.` `` with `stats = getSpeakingStats({ now: BUILD_DATE })`, replacing the hand-written line and its C7 comment (home-sections C7, amended). On 2026-12-09 that reads "43 talks at 25 events in 11 countries since 2023, …", where the old line said 42, 24 and 11.

- **D3 · Each appearance names its country.** A country isn't parsed from `event.location`, whose strings mix forms ("London, UK", "Pontiac, MI, US", "Virtual", "Remote"). The event gains a typed field, `country?: CountryCode`, where `CountryCode` is the union of the codes the locations already show (`'DE' | 'DK' | 'EE' | 'FI' | 'LT' | 'MD' | 'NL' | 'NO' | 'SE' | 'UK' | 'US'`), so a typo fails type-checking and a new country is one added member. It's left out for a virtual or remote appearance. `location` stays the display text. A test in `events.test.ts` keeps the two in step: with a `country`, the `location` ends `, {country}`; without one, it's `Virtual` or `Remote`.

- **D4 · Data links only when the data exists.** About D3's rule, which every page follows: an appearance's Watch, Slides and Visit links, and the ticket's Get tickets, render only when the appearance has the data, and nothing renders in their place. So:
  - **Slides:** no appearance has slides today, so no Slides link renders on either page, though the frames draw one on every row. The frames show where it goes once a deck is added.
  - **Visit:** the frames draw Visit on NDC London's ticket. `events.ts` on `main` has no `event.href` for NDC London, so neither page renders Visit until that data lands (Content to confirm C2).
  - **Past rows never link the event:** an event's site rolls over to its next edition, so EventRow has no event link (the year annotations).

- **D5 · Link names for the event links.** A Watch, Slides or Visit link repeats on the page with different destinations, so each gets a unique accessible name that contains its visible text, and for Watch and Visit starts with it (2.5.3, A11Y-04), as Figma's annotations write it. It's an `aria-label`, not visually hidden text, for home-sections D5's reason (`VisuallyHidden` isn't exported from `@dy/react`, and Anchor appends nothing over a consumer label, anchor D12). The names come from three functions in `content/events.ts`, each with a test, so the page and the twin can't drift:
  - `watchLinkName({ event, talk })`: "Watch {talk} from {event} on YouTube", such as "Watch Codebase to Community: Rebuilding Trust in Legacy Design Systems from Converge on YouTube". Every `videoHref` is a YouTube URL (`youtu.be` or `youtube.com`), which a test checks, so the name stays true.
  - `slidesLinkName({ event, size, talk })`: "Download {talk} slides from {event} (PDF, {size})". It contains "slides" in lower case; speech input and 2.5.3 match case-insensitively, and its test asserts the name contains the visible label, ignoring case.
  - `visitLinkName({ event })`: "Visit the {event} website", such as "Visit the NDC London website".

  "Get tickets" can repeat too once two talks are upcoming, so it takes `linkName({ label, context: event.name })`, "Get tickets: NDC London" (home-sections D5). The visible labels are content, in one `eventLabels` object in `events.ts`: `getTickets` "Get tickets", `slides` "Slides", `visit` "Visit", `watch` "Watch". They leave `home.ts`'s `labels`, which keeps Home's own (home-sections D1, amended).

- **D6 · Slides are downloads with a size.** An appearance's `slidesHref?: string` becomes `slides?: { href: string; size: string }`: the deck is a PDF hosted in `public/` (the Slides annotation), and its name states the size. As About's downloads do (about D13), the link has the `download` attribute and a test in `events.test.ts` checks that each `slides.href` names a file in `public/` and that `size` is `formatFileSize({ bytes })` of its length. No appearance has slides today, so the test passes vacuously until the first one is added.

- **D7 · Headings and landmarks.** The page's one `h1` is "Stories from the stage" (PageIntro, D9). The `h2`s are "What I talk about", "Upcoming" and "Past events". The `h3`s are the three topics (under "What I talk about"), each upcoming talk's title (EventTicket) and each year (under "Past events"). A stat is not a heading (A11Y-13). Landmarks are the shell's (home-shell D7); inside `main`, "What I talk about" is a `<section aria-labelledby>` named by its `h2`, a region as About's Materials is (about D7), and each other `h2` heads a Section, which is one too. The intro is the page's main content and needs no landmark.

- **D8 · PageMain: one band and brand mark for every page but Home.** Daniel's requirement: About's page background is lifted into one shared pattern that every non-Home page renders, and no page places the mark itself (Figma's PageMain 536:25890 and its annotation; Daniel, 2026-12-09). About's band and mark, as about D14 built them, move into PageMain unchanged:
  - **Element:** a `<div className={cx('page-grid', styles['page-main'])}>`, the first child of the root layout's `main`. Its module sets `grid-column: full`, so it spans the whole of `main`, and being a `page-grid` itself (home-shell D5), with the same width as `main`, it lays out the same columns: a child sits in the content column, and a `full-bleed` child, such as a Section or About's band, spans the full width as it did directly in `main`. It's `position: relative`, `overflow: clip` and `isolation: isolate` (home-sections, BrandMark's Placement), with no padding of its own.
  - **Decoration:** its first child, an `aria-hidden` wrapper holding a `BrandMark`, with `position: absolute`, `inset: 0`, `grid-column: full`, `grid-row: auto` and `z-index: -1`, and about D14's crop exactly: `--brand-mark-inset-inline-start: 100%`, `--brand-mark-inset-block-start: 100%` and `--brand-mark-translate: -70.3% -62.4%`. So the mark is pinned to the block-end, inline-end corner of the page's content, at every width.
  - **Props:** `children`, the page's bands. "`<main>`" in Figma's name is the shell's `main`, which stays in the root layout (home-shell D6, D8): PageMain is its content, not a second `main`.
  - **About:** `app/about/page.tsx` renders `<PageMain><AboutIntro about={about} /></PageMain>`, and AboutIntro drops its mark wrapper and its `position`, `overflow` and `isolation`, keeping `full-bleed` and its block padding. PageMain's only child is AboutIntro and it adds no padding, so their boxes coincide and the mark lands exactly where about D14 put it: About renders identically (about D14, amended). Home keeps the Hero's and the brand Sections' own marks and doesn't use PageMain.
  - **Speaking:** the mark sits at the corner of the page's last band, Past events, where both frames draw it. The brand Section paints its own fill and mark above PageMain's (home-sections D11). The year panels' `--dy-color-surface-sunken` fill is opaque and paints above the mark (`z-index: -1` in PageMain's isolated stack), so no row text or link sits on the mark: with today's four year panels it shows only in the gaps around them (with fewer, shorter panels it could reach the section's header), and as a 3% tint it's decoration with no contrast requirement (home-sections, BrandMark). The same crop therefore serves Speaking unchanged.

- **D9 · PageIntro: one intro heading block.** About's eyebrow, `h1`, accent rule and lede move from AboutIntro into a shared PageIntro pattern, which AboutIntro and SpeakingIntro both render, so the lede's display/s stopgap (about D11) lives in one module. Its markup and CSS are AboutIntro's, moved: a `stack` with `--stack-space: var(--dy-space-xl)` of (1) a `stack` with `--stack-space: var(--dy-space-s)` holding the eyebrow (`Typography size="s" weight="strong" casing="uppercase" intent="brand"`), the `Heading as="h1" size="l" intent="strong"` and the `aria-hidden` accent rule, and (2) the lede, the pattern-owned display/s `<p>` with about D11's declarations and `TODO`. AboutIntro's main column then holds PageIntro and its Prose at the same `xl` gap, so About is unchanged (about D11, amended). Props: `intro: PageIntroContent`, `{ eyebrow: string; lede: string; title: string }`. **Amended by case-study D4:** a page below another passes `breadcrumbs` in the eyebrow's place.

- **D10 · The intro's layout responds to its container.** SpeakingIntro follows AboutIntro's model (about D9): a full-bleed band with `--dy-space-layout-section-block` block padding, a content-column frame with `container-type: inline-size`, and one layout child, a flex row with gap `--dy-space-2xl`, `justify-content: center` and `align-items: start`, of the main column (`flex: 0 1 var(--dy-size-prose-inline-max)`, Figma's 600px) and the topics aside, a `PageAside size="m"` (Figma's 400px, Token gaps 1), which hugs its content rather than running the row's full height (D19, the revised 1440 frame). Long text wraps inside each column, and every width is in `rem`, so the columns grow with the text size. Below a `65.5rem` container, where the measure, the gap and the aside stop fitting (37.5rem + 3rem + 25rem; the build measures it and records the final raw `rem` here, home-shell D4), it becomes a column whose children take `flex: none`, up to the same measure, centred (`max-inline-size: var(--dy-size-prose-inline-max)`, `margin-inline: auto`). One DOM order at every width: the intro, the pitch, the stats, then the aside (A11Y-06). The aside isn't sticky: no annotation asks for it, and at about 44rem tall it would outgrow a short viewport. **Amended by case-study D13 (Daniel, 2026-12-12):** the band, frame and layout are the shared `PageLayout`, with `asideSize="m"` and `mainSize="fill"`: in the row, the main column starts at the content column's edge, above Upcoming and Past events, and the aside ends at the other (Daniel, 2026-12-12). The text keeps the measure, and Stats stays centred under it. Stacked, nothing changes.

- **D11 · Stats' number is a pattern-owned display/l span.** Typography has no display sizes, so each count is a pattern-owned `<span>` with EventTicket's day declarations (home-sections Token gaps 2): `font: var(--dy-font-weight-bold) var(--dy-font-size-display-l) / var(--dy-font-line-height-none) var(--dy-font-family-heading)`, `letter-spacing: calc(var(--dy-font-letter-spacing-tight) * 1em)` and `color: var(--dy-color-text-strong)`, with the same `TODO` to become a Typography display size once `/spec typography` adds one. It's the third exception to home-shell D1's text rule, after EventTicket's day and the lede (D9), and Figma's Stats description names it. It isn't a heading (A11Y-13). **Amended by case-study D8:** the pattern is now `Stats` (it was SpeakingStats), shared with the case studies' outcomes. Speaking's appearance is unchanged.

- **D12 · Speaking reuses Home's Section, full-bleed brand band included.** Daniel's requirement: the page's three bands below the intro are Home's `Section`, with no second full-bleed implementation (Daniel, 2026-12-09). Section is already shareable (home-shell, Section; home-sections D11), so it's used as it is:
  - **Upcoming** and **Past events:** default Sections, no description, no action, no divider, as the frames draw them.

- **D13 · EventTicket: one ticket for Home and Speaking.** Daniel's requirement: the upcoming ticket is the one existing `patterns/EventTicket`, used by both pages and fed from `events.ts`, with no copy or event content in two places (Daniel, 2026-12-09). It changes for both pages as Figma's EventTicket 517:13375 now draws it:
  - **Visit:** "Event site" becomes "Visit" (`eventLabels.visit`), an `Anchor variant="inline" intent="subtle"` with `linkIcon`'s trailing arrow (another site, home-sections D5), rendered only for an upcoming appearance with an `event.href`, named by `visitLinkName` (D5). EventTicket only ever shows upcoming appearances, so it renders Visit whenever `event.href` exists.
  - **Get tickets:** unchanged, an `Anchor variant="outlined" intent="brand" size="m"`, now named by `linkName` (D5).
  - **The ticket:** `--dy-color-surface-sunken`, `--dy-border-radius-rounded-container`, and a `--dy-border-width-default` border in `transparent`, which Figma doesn't draw but forced colours paints, so the ticket keeps its edge there (CSS-08, as the header's border, home-shell SiteHeader). Each cell is padded `--dy-space-xl`. The date stub is `flex: 0 0 12.5rem` (Figma's 200px, Token gaps 2) with its day and month centred at every width, a long month or year wrapping inside it, and it alone is divided from the rest, by a `--dy-border-width-default` **dashed** `--dy-color-border-default` border: inline-end in the row, block-end in the column. The event cell takes the spare width (`flex: 1 1 0`) and has no divider before the actions. The actions cell keeps its content's width (`flex: none`), a `stack` with `--stack-space: var(--dy-space-s)`, its links at the inline end in the row and centred in the column, where Get tickets keeps its own width, as Figma's narrow variant draws it. With neither link, the actions cell isn't rendered at all, padding and all, as today (home-sections, EventTicket), so on `main` NDC London's ticket has two cells. The row still becomes a column below a `44rem` container (home-sections, EventTicket).
  - **Upcoming list (Speaking):** an `UpcomingEvents` pattern renders the appearances from `listUpcoming({ now })` (`events.ts`, the appearances on or after today's UTC day, soonest first, with a test). One renders as a bare EventTicket; two or more as a `<ul role="list">` that's a `stack` with `--stack-space: var(--dy-space-xl)`, one EventTicket per `<li>` (the Upcoming annotation, home-sections D3). With none, the page leaves out the Upcoming Section, and the twin its `##` (home-sections D12's rule). Home keeps `getUpcoming`, the first of the same list.

- **D14 · EventRow: Watch and Slides, as Figma now draws them.** EventRow 517:13696 changes for both pages. The last row of a list has no block-end padding, so its panel's padding is equal at both ends, on Home too (amended, Daniel, 2026-12-12):
  - **Links:** "Watch" (`YoutubeIcon`, `videoHref`) then "Slides" (`DownloadIcon`, `slides`, D6), each an `Anchor variant="outlined" intent="subtle" size="s"` with its icon as `iconLeading`, rendered only when its data exists (D4) and named by `watchLinkName` and `slidesLinkName` (D5). With neither, the links cluster isn't rendered, so it adds no gap, as EventRow does today. Links open in the same tab, as every link does (home-shell D10). They replace "Slides" and "Video" inline brand links. They take Figma's leading icons instead of `linkIcon`'s trailing arrow: an Anchor has one icon, and each name already says where it goes (home-sections D5, amended). The icons are decorative (A11Y-08). `youtube` is in `@dy/icons` (#229).
  - **Layout:** the `<li>` keeps `container-type: inline-size`, now padded `--dy-space-l` on the block axis, and holds a flex row with gap `--dy-space-xl` and `align-items: center` of the event (`flex: 0 0 12.5rem`, Figma's 200px, Token gaps 2), the title (`flex: 1 1 0`) and the links, a `cluster` with `--cluster-space: var(--dy-space-s)`. Below a `32rem` container it's a column with the same `xl` gap, each child `flex: none` at the full width, and the links stack, each spanning the row (`flex-direction: column`, `--cluster-align: stretch`), as Figma's narrow variant draws them. The type is unchanged (home-sections, EventRow).
  - **Rules between rows:** a block border between rows, never after the last (EventRow's description). RecentEvents already draws it as `li + li`, so Home needs no change for that, and Speaking's years inherit it.

- **D15 · RecentEvents: one panel for "Recently" and each year.** Figma draws each year of Past events as the same panel as Home's "Recently", so RecentEvents gains a `title: string` prop (its `h3`) and its `action` becomes optional: Home passes `labels.recently` and "All talks and events", and each year passes its year and no action. Its stack gap becomes `--dy-space-s`, Figma's 12px between the header and the rows in both (517:14381), now that the rows carry `l` padding. A `PastEvents` pattern renders Past events' content: a `stack` with `--stack-space: var(--dy-space-xl)` (Figma's 32px) of one RecentEvents per `AppearanceYear`, from `groupPastByYear({ now })` in `events.ts` (with a test): the past appearances grouped by their UTC year, newest year first and newest first within it, each `{ year: number; appearances: AppearanceWithTalk[] }`.

- **D16 · The topics.** "What I talk about" is a `PageAside` with `topics.id`, `topics.title` and `topics.description`, which renders the `<section aria-labelledby={topics.id}>` (D7) and its `SectionHeader` (D19), holding a `ServiceList` of the topics, one `<li>` per topic, each a `ServiceItem` (the Topics annotation; its title is an `h3`), divided by slants (home-sections, ServiceList; Daniel, 2026-12-11). SectionHeader is rendered outside a Section here, inside PageAside: its `id` is still the one source of the heading's id and the region's `aria-labelledby` (home-shell D16, extended). Its heading is SectionHeader's `Heading size="m"`; Figma draws the aside's title in compact display/m, 24px, even at 1440, which no Heading size gives with uppercase at that width. Heading `m` is the fluid display/m, 24px at 390 (matching the mobile frame) and 32px at 1440, so the build uses Section's title style everywhere and the title is 8px larger than the 1440 frame. Daniel settles that difference in this spec's review: merging it with D16 as written accepts it, as about D4 did for its arrows, so the build doesn't raise it as a visual difference. The aside is narrower than ServiceList's row threshold, so the topics are always its column: `--dy-space-l` either side of each slant, the frames' 24px (amended, Daniel, 2026-12-11, from 48px and 32px gaps). The header, the space below it and the aside's border and padding are PageAside's, in both layouts (D19).

- **D17 · The Markdown twin.** `/speaking.md`, from one new registry entry: `speaking: { path: '/speaking', render: renderSpeaking, title: 'Speaking' }` (home-sections D9).
  - **Shape:** `# Stories from the stage`, the eyebrow, the lede and the pitch paragraphs, then the stats as a list ("43 Talks", the count and the label as the page reads them), then the invite as a list of one link, as the Hero's actions are (D20). `## What I talk about`, its description, and a `###` per topic with its description. `## Upcoming` (left out with no upcoming appearance), with each ticket as home-sections D9's ticket shape, its links labelled "Get tickets" and "Visit". `## Past events`, with a `###` per year and its rows as a list, in home-sections D9's row shape, each row's links labelled "Watch" and "Slides". Decoration has no Markdown.
  - **Shared helpers:** the ticket and row blocks move from `markdown/home.ts` into `markdown/events.ts` (`ticketBlocks({ upcoming })`, `eventRow({ recent })`), with a sibling test, so Home's twin and Speaking's render events one way (FS-05). The pitch renders through `prose` (about D12).
  - **Test:** `markdown/speaking.test.ts` checks that every heading, paragraph, stat, topic, the ask's absolute href and every appearance's title and link in `speaking.ts` appear in the output (home-sections D9).
  - **Discovery:** the page's `metadata` sets `title` from the registry and `alternates.types['text/markdown']` to `'/speaking.md'`; `/llms.txt` lists it from the registry.

- **D18 · Server only, rebuilt by date.** Every pattern here is a Server Component (home-sections D10). `speaking.ts` derives its stats, upcoming list and years with the build date, as `home.ts` does (home-sections D12); the one `BUILD_DATE` moves to `events.ts`, and both modules import it.
- **D19 · One aside for every page but Home.** The aside beside a page's main column is one pattern, PageAside, used by About's Materials and Pronouns and profiles (`size="s"`; `isSticky` until about D17) and Speaking's topics (`size="m"`), and by any later page with one (Daniel, 2026-12-09, revising the 1440 frame). In the row it hugs its content (`align-self: start`), with block padding at both ends of the eyebrow's line plus its gap, `calc(var(--dy-font-size-body-s) * var(--dy-font-line-height-default) + var(--dy-space-s))` (about 33px; amended, Daniel, 2026-12-09, from `--dy-space-2xl`) and `--dy-space-xl` inline-start padding behind a `var(--dy-border-width-default) solid var(--dy-color-border-subtle)` inline-start border, so the border runs as tall as the content with equal space above and below. When its page's layout stacks, the border moves to the block start with `--dy-space-xl` above the content and none below, as About's narrow aside already is (Daniel, 2026-12-09), and the aside takes `flex: none` and spans the column up to the reading measure, centred. Borders, so they stay visible in forced colours (CSS-08), and its width includes them and the padding (the reset's `box-sizing: border-box`). `size` sets both its row width and the container width it stacks below, the same threshold as its page's layout: `s` is `20rem` below `61rem` (about Token gaps 1) and `m` is `25rem` below `65.5rem` (Token gaps 1). A container query can't read a custom property, so each size owns its query. `isSticky` keeps about D10's stickiness, in the row only, set through `data-sticky="true"` (CSS-06); Speaking's topics aren't sticky (D10). It answers its page's frame container, as the layout does. **Amended by about D17 (Daniel, 2026-12-12):** consecutive asides (`.page-aside + .page-aside`) read as one column. In the row they touch, so their inline-start borders run as one. Stacked, a later aside takes no block-start border and a `--dy-space-2xl` block-start margin, the layouts' gap, which each size's stacked query sets; a first aside is unchanged. No consumer passes `isSticky` now, and the prop stays for an aside short enough to use it (D10).
  - **Its header (amended, Daniel, 2026-12-09).** Every aside has the same header, so PageAside owns it, as Figma's PageAside 542:47013 draws it: a `SectionHeader` (no action, not inverse), then a slot for the page's content. PageAside's root is the `<section aria-labelledby={id}>`, a region named by its `h2`, not an `<aside>` (about D7), and a `stack` with `--stack-space: var(--dy-space-l)` (Figma's 24px, About's spacing, which every aside now takes; Speaking's topics move up from 48px) of the SectionHeader and its `children`. So About's Materials takes Speaking's heading, the `h2` at Heading `m` with the accent rule, and its description at SectionHeader's `l`, where About drew an `xs` title and an `m` description (about, Materials). The `id` is the one source of the heading's id and the region's `aria-labelledby` (home-shell D16, extended). The page's content in the slot brings no header or region of its own.
  - **Its heading lines up with the page's `h1` (amended, Daniel, 2026-12-09).** In the row, the top of the aside heading's capitals sits level with the top of the main column's `h1` capitals: PageIntro puts the eyebrow's line and an `s` gap above the `h1`, and the aside's block-start padding is that same length, so both headings' line boxes start together. The line heights differ (`none` against `tight`), so Inclusive Sans' capitals start 0.13em below the `h1`'s line box and 0.23em below the `h2`'s (ascent 0.95em, cap height 0.72em, measured in Chromium), and the tops land within about 1px at the row's narrowest width and 2px from 1440 up. Exact alignment needs `text-box` trimming, which isn't Baseline (CSS-13). Figma binds the padding to `--dy-space-xl` (32px), the nearest variable, since a Figma variable can't hold the `calc()`; the build doesn't raise that 1px as a visual difference.
- **D20 · One call to action under the intro, as Work's (Daniel, 2026-12-11).** The brand "Invite me to speak" band is gone: a full-bleed brand band now means content sectioning, not a call to action. SpeakingIntro takes `invite: SiteLink` (`{ href: CONTACT_HREF, label: 'Invite me to speak' }` in `speaking.ts`) and renders it last in the main column, after the stats: an `Anchor as={Link} variant="filled" intent="brand" size="l"` with `iconTrailing={linkIcon({ href, icon: ArrowRightIcon })}`, Figma's "Invite me to speak (a, /contact)". It's in a wrapper `div` (Anchor takes no `className`, TS-01) that's `display: block` in the row layout, so the Anchor keeps its own width at the column's start, and `display: grid` below SpeakingIntro's `65.5rem` container, so it fills the column as the mobile frame draws it. **Amended by contact D8:** the `href` is `contactHref({ subject: 'speaking' })`, an app route, so `linkIcon` gives it the arrow (home-sections D5). With no `#invite` target left, Home's "Book me to speak" goes there too (home-sections C1, amended). **Amended by writing D17 (Daniel, 2026-12-12):** the call to action and its width are the shared `PageAction`'s, and look the same.

## Patterns

Each pattern follows home-shell D1 to D3: a folder in `apps/portfolio/patterns/`, a module CSS file in `@layer dy.react`, layout through the global compositions joined with `cx`, and its Props list as its whole API. Where this spec gives no gap, the build uses Figma's.

### PageMain

The band and brand mark of every non-Home page (D8). Props: `children`.

### PageAside

The aside beside a page's main column (D19). Figma's PageAside 542:47013. Props: `children` (the content under the header), `description?: string` (SectionHeader's description), `id: string` (the `h2`'s id, which names the region), `isSticky?` (default `false`), `size: 's' | 'm'` and `title: string` (the `h2`'s text).

### PageIntro

The eyebrow, `h1`, accent rule and lede, shared by About and Speaking (D9). Props: `intro: PageIntroContent`.

### SpeakingIntro

The page's first band: the intro, the pitch and the stats beside "What I talk about". Like AboutIntro, it isn't a Section.

- **Element:** a `<div className="full-bleed">` with block padding `--dy-space-layout-section-block` at both ends, holding the frame and its layout (D10).
- **Props:** `intro`, `invite`, `stats` and `topics`, from `speaking` (D1, D20).
- **Main column:** a `stack` with `--stack-space: var(--dy-space-2xl)` (Figma's 48px) of a `stack` with `--stack-space: var(--dy-space-xl)` holding `PageIntro` and a `Prose` of `intro.pitch` (about's Prose), then `Stats`, centred at the reading measure (D10, amended).
- **Aside:** the topics (D16), in a `PageAside size="m"` with the topics' `id`, `title` and `description` (D10, D19).

### Stats

The counts, from D2 (Figma 533:25289).

- **Props:** `stats: Stat[]`, where `Stat` is `{ label: string; value: number }`. `speaking.ts` builds the three, in order, from `getSpeakingStats`: `appearances` "Talks", `events` "Events", `countries` "Countries".
- **Element:** a `<ul role="list">` that's a `cluster` with `--cluster-justify: center` and `--cluster-space: var(--dy-space-2xl)`, or `var(--dy-space-l)` below SpeakingIntro's `65.5rem` container (its narrow variant), answering the intro frame's query. Each `<li>` is a `stack` with `--stack-space: var(--dy-space-2xs)` and `align-items: center`, holding the number (D11) and the label, `Typography as="span" size="s" weight="strong" casing="uppercase" intent="brand"`, uppercased by CSS (A11Y-15). Each item reads as one phrase, "43 Talks": the two spans are separated by a literal space in the JSX (`{' '}`), which the flex layout hides visually, so the accessible text is "43 Talks", never "43Talks". Not a `<dl>`: the value comes first (Figma's description).

### UpcomingEvents

The Upcoming Section's content (D13). Props: `appearances: AppearanceWithTalk[]`, at least one.

### PastEvents

The Past events Section's content (D15). Props: `years: AppearanceYear[]`.

### EventTicket, EventRow and RecentEvents (changed)

As D13, D14 and D15 say, for both pages. Their props: EventTicket `appearance` and `talk`, unchanged; EventRow `appearance` and `talk`, unchanged; RecentEvents `appearances`, `title` and `action?`.

### The page

`app/speaking/page.tsx` renders, in `main`: `<PageMain>` holding `SpeakingIntro` (with the invite, D20), the Upcoming `Section` with `UpcomingEvents` (when there's an appearance), and the Past events `Section` with `PastEvents`. It exports `metadata` (D17). The nav's Speaking item is current through `SiteNavigation` (home-shell D9).

## Content

`content/speaking.ts` holds this copy exactly as typed in Figma, apostrophes included (C4).

- **Eyebrow:** "Speaking".
- **Title:** "Stories from the stage".
- **Lede:** "I've been teaching people to build for the web since 2015, first in bootcamp classrooms and meetups, now on conference stages."
- **Pitch:**
  1. Good talks and workshops work like good stories. There's a character with a problem, a world that gets in the way, and an ending that sticks. It's how I write, and it's how I speak.
  2. Every session is a labor of love: slides designed by hand, pre-recorded demos that work even when the event Wi-Fi doesn't, and real-world scenarios with takeaways your team can use the very next day (assuming it's not a weekend).
  3. From keynotes to technical deep dives and half-day workshops, I bring an entertaining, interactive story, hands-on practical insights and the expertise and professionalism your event deserves. Let's talk.
- **Stats labels:** "Talks", "Events", "Countries".
- **What I talk about** (`id: 'what-i-talk-about'`): description "The topics I’m most passionate about.", and the topics:
  - **Accessibility:** "Modern-day life is lived online. Accessibility is the difference between including or excluding people from that life. From ARIA Live Regions to Forced Colors Mode, every technical deep dive puts people first."
  - **Design systems:** "As AI makes components cheap, resilient design systems require ever greater trust: not only from the community and its stakeholders, but their agents as well."
  - **Modern HTML & CSS:** "The frontend is fracturing, and browsers are providing more accessibility, performance and resiliency natively than ever before. But only if we know how to use it."
- **Invite me to speak:** the CTA's label, to `contactHref({ subject: 'speaking' })` (D20, contact D8).
- **Upcoming** (`id: 'upcoming'`) and **Past events** (`id: 'past-events'`): titles only.
- **Events:** every appearance, talk, date, location and link from `events.ts`, unchanged, plus each event's `country` (D3).

## Content to confirm

`speaking.ts` and `events.ts` hold every value below in one place. The build uses the stand-in shown, and Daniel can correct any of them in the spec PR's review.

| #   | What                                                                                                                                           | Stand-in                                                          |
| :-- | :--------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------- |
| C1  | "Get in touch" is annotated `/contact`, "the eventual /contact page"; no Contact page exists, and every other contact ask uses `CONTACT_HREF`. | Settled by contact D8: it exists now, `/contact?subject=speaking` |
| C2  | The frames draw Visit for NDC London, whose `event.href` isn't on `main`. Visit renders once that data merges (D4).                            | No Visit until the href exists                                    |
| C3  | Figma's Stats notes ask whether RenderCon and RenderCon Nairobi are one series. D2 counts distinct names, so they're two events.               | Two events: 25 in all on 2026-12-09                               |
| C4  | "The topics I’m most passionate about." uses a curly apostrophe; every other apostrophe on the page is straight.                               | As typed in Figma                                                 |

## Token gaps

Nothing here is invented. Where Figma has no token, the code uses a raw content-driven length, as in the Home and About specs.

1. **Aside width and threshold.** Figma's aside is 400px with no size token: `25rem`, and the `65.5rem` threshold it implies (D10), like about's Token gaps 1.
2. **Event and stub widths.** EventRow's event column and EventTicket's date stub are Figma's 200px, `12.5rem`, with no size token.
3. **Display figure.** Stats' number is the display/l stopgap (D11, home-sections Token gaps 2).
4. **The mark's crop and accent rule.** As about's Token gaps 2 and 3, now in PageMain and PageIntro.

## Accepted differences

- **Space after the last Section.** Below the 2023 panel the page runs about 50px past the frames before the footer (about 97px against 47 at 1440, 80 against 32 at 390). It's Section's symmetric block padding, one rhythm at both ends (home-shell D13), which this page reuses unchanged (D12). Accepted (Daniel, 2026-12-09).
- **Space between two Sections.** Between the Upcoming ticket and the "Past events" heading the page has about 48px more than the frames at 1440 and 45px more at 390, from the same symmetric Section padding (home-shell D13): each Section's block-end padding meets the next one's block-start padding. Accepted (Daniel, 2026-12-09). **Settled (Daniel, 2026-12-12):** 192px was too much, so the gap is now the frames' 144px at 1440 and 112px at 390 (home-shell D13, amended).
- **The 390 topics' top border.** Stacked, the topics take PageAside's block-start border (D19), as About's stacked aside does, where the mobile frame 533:25528 draws none above "What I talk about". Daniel chose one stacked treatment for every page's aside (Daniel, 2026-12-09).
- **The footer.** SiteFooter draws a block-start rule that the frames don't, and at 390 it stacks the logo mark above the quote, as about's Accepted differences already records. It's the one shared shell (home-shell, SiteFooter), which this page doesn't change. Accepted (Daniel, 2026-12-09).

## Done when

- `pnpm dev` shows Speaking on `localhost:3000/speaking` at 390 and 1440, matching the frames within the content's natural reflow and D4's missing data links (no Slides, and no Visit without NDC London's href): the topics beside the intro on wide containers and below the stats on narrow ones, the invite CTA under the stats, the ticket, and one panel per year from 2026 to 2023.
- About at `/about` renders exactly as before at 390 and 1440, mark included (D8, D9), and Home renders its ticket and "Recently" rows as Figma's EventTicket and EventRow now draw them (D13, D14), with its Speaking description derived (D2).
- The nav's Speaking item has `aria-current="page"`.
- `curl localhost:3000/speaking.md` returns `text/markdown` with the page's headings, text, stats and links, absolute. `/llms.txt` lists `/speaking.md`. The page's head has the `text/markdown` alternate and the title "Speaking · Daniel Yuschick".
- Every Watch link's accessible name reads "Watch {talk} from {event} on YouTube", and Visit, when it renders, "Visit the {event} website".
- Keyboard: every link is reachable in DOM order at both widths, and no focused link is hidden under the sticky header.
- axe reports no violations. The outline is one `h1`, four `h2`s (three with nothing upcoming) and `h3`s only beneath them; the stats, topics, upcoming tickets (when two or more) and each year's rows are lists that announce their counts.
- In forced colours the accent rules and bars, the aside's border, the ticket's edge and dashed divider and the rows' rules stay visible, and both BrandMarks drop out.
- The gates pass (`pnpm turbo run lint check-types build test`, `pnpm format:check`), with Vitest coverage for `getSpeakingStats`, `listUpcoming`, `groupPastByYear`, the three link names, the country and video checks, the Speaking renderer and the shared event Markdown helpers, and a `pattern-reviewer` pass finds no violations of this spec or the standards.
