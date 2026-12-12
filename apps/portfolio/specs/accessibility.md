---
page: Accessibility
route: /accessibility
figmaNodes:
  desktop: 540:40972
  mobile: 540:43208
---

# Accessibility

## Purpose

The Accessibility page: why accessibility matters to Daniel, how this site holds itself to it, and how to tell him when something gets in the way. It's the site's accessibility statement, written in his voice rather than as a compliance notice. It sits in the shell [`home-shell.md`](home-shell.md) defines, follows the content and Markdown conventions of [`home-sections.md`](home-sections.md), and renders the shared PageMain and PageIntro of [`speaking.md`](speaking.md) and About's Prose ([`about.md`](about.md)). Their decisions (home-shell D1 to D17, home-sections D1 to D12, about D1 to D16, speaking D1 to D18) apply here unchanged unless this spec says otherwise.

The footer links get a current-page state here, the first page reached only from the footer that needs one (D6, D7). Where this spec changes the shell, `home-shell.md` is amended to match.

The build follows Speaking's: PageMain and PageIntro are built there, so `/implement accessibility` runs once that build has merged. About's Prose and `markdown/prose.ts` are already on `main`.

These are app patterns in `apps/portfolio`, not `@dy/react` components (home-shell, Purpose).

## Sources

| What                               | Figma node                                                |
| :--------------------------------- | :-------------------------------------------------------- |
| Accessibility, desktop (1440)      | 540:40972                                                 |
| Accessibility, mobile (390)        | 540:43208                                                 |
| PageMain                           | 536:25890 (instances 540:40974 at 1440, 540:43210 at 390) |
| SiteFooter (`width`)               | 496:2581 (instances 540:40975 at 1440, 540:43211 at 390)  |
| Daniel's annotations on the frames | SiteFooter's "Footer links" (the current link, D6 and D7) |

As in the Home, About and Speaking specs, Figma's `width=wide|narrow` variants document a layout at each container size and are never props (home-shell D4). SiteFooter's `current · Media kit`, `current · Contact` and `current · Accessibility` booleans show which link is current in a frame. They aren't props either: the code derives the current link from the URL (D6). Every string below is Figma's, verbatim (Daniel, 2026-12-09).

## Decisions

- **D1 · One content source, two renderings.** Everything the page shows comes from `apps/portfolio/content/accessibility.ts`, a typed module like `about.ts` (about D1), which the page and its Markdown twin (D9) both read. It exports one `accessibility` object, `satisfies AccessibilityContent`:

  ```ts
  export interface AccessibilityContent extends PageIntroContent {
    body: ProseParagraph[];
  }
  ```

  `PageIntroContent` comes from PageIntro (speaking D9) and `ProseParagraph` from Prose (about D2). The page's `<title>` reads the registry's title, "Accessibility" (D9), so the string has one source.

- **D2 · One column at the reading measure.** The page has no aside, so its band is a single column: PageIntro, then the body's Prose, at most `var(--dy-size-prose-inline-max)` wide (Figma's 600px "Main" frame) and centred in the content column with `margin-inline: auto` (Daniel, 2026-12-09). Nothing changes with the container's width, so it needs no container query or threshold: the column shrinks with the content column below the measure (home-shell D4). The mobile frame draws the same column at 342px. **Amended by case-study D13 (Daniel, 2026-12-12):** the band is the shared `PageLayout mainSize="prose"`, with nothing changed on the page.
- **D3 · Links in prose.** As about D4: each link is an `Anchor variant="inline" intent="brand"` with `as={Link}`. "open on GitHub" goes to another site, so it gets the up-right arrow (`linkIcon`, home-sections D5), which Figma's hyperlinked text can't draw. As about D4, merging this spec accepts the arrow, so the build doesn't raise it as a visual difference. "email me" is `CONTACT_HREF` from `content/site.ts`, a `mailto:` that gets no icon (home-shell D10), as every other contact ask uses it (speaking C1). Neither link text repeats on the page, so neither needs `linkName` (home-sections D5).
- **D4 · Headings and landmarks.** The page's one `h1` is "Everyone's invited" (PageIntro), and its eyebrow is "Accessibility", the page's name, as on About and Speaking. There's nothing else to head: the body is three paragraphs, so the page has no `h2` (A11Y-13). The landmarks are the shell's (home-shell D7). The intro and body are the page's main content and need no region of their own.
- **D5 · PageProse: the band of a text page.** A new pattern, PageProse, renders the band (see Patterns). It's general rather than an `AccessibilityIntro`, because the shell's other text pages (the media kit, and any later policy page) have the same shape: an intro, then prose, at the measure. Like AboutIntro and SpeakingIntro, it isn't a Section and has no `h2` header of its own. **Amended by case-study D13 (Daniel, 2026-12-12):** PageProse is removed. The page renders `PageLayout`, `PageIntro` and `Prose` itself.
- **D6 · The footer marks the current page.** Daniel's requirement: when the current page is one the footer links to (the media kit, contact or accessibility), its footer link is marked as the current page, as the primary nav's items are (Daniel, 2026-12-09; the "Footer links" annotation).
  - **Semantics:** the matching link's `<a>` gets `aria-current="page"`, so the current page is in the markup, not only in the styling (1.3.1, A11Y-01). Anchor passes native attributes through to its `<a>`, and the Link adapter passes them on to Next's `Link` or the plain `<a>` (home-shell D10), so the attribute needs no change in `@dy/react`.
  - **Matching:** a new `isCurrentPage({ href, pathname })` (TS-03) returns `true` when `href` is an app route (`isAppRoute`, home-shell D10) and its path equals `pathname`, compared exactly, case and encoding as written (navigation D13), each with anything from the first `?` or `#` dropped and one trailing `/` removed unless the path is `/`. That's the exact-match half of Navigation's rule (navigation D13): a footer link has no subpages, so it is never an ancestor and never gets `aria-current="true"`. Another site, a `mailto:` and `/rss.xml` never match. `@dy/react` doesn't export Navigation's derivation, so this is the app's own utility, with a sibling test (home-shell D2, FS-05). It's link logic, so it lives in `patterns/Link/` beside `isAppRoute` and `isOtherSite`, and is exported from that folder's `index.ts`, as home-sections D5 placed `isOtherSite`.
  - **Where the path comes from:** the footer's links move into a new client island, SiteFooterLinks, which reads `usePathname()`, as SiteNavigation does (home-shell D9, amended). It's server-rendered too, so `aria-current` is in the server HTML before hydration. SiteFooter stays a Server Component and renders it.
- **D7 · The current link's bar is its list item's border.** Library components take no `className` or `style`, so the pattern styles a wrapper it owns (home-shell D1): the link's `<li>`, as Daniel proposed (Daniel, 2026-12-09). Every footer `<li>` has a `border-block-end` of `var(--dy-border-width-strong)`, transparent, so the bar reserves its space and the current link doesn't shift the row (Figma's `li` frames reserve it the same way, and every footer is 4px taller for it). The end group's cluster still centres its items, so the copyright centres on the taller items, as the frames draw it. Each `<li>` carries the pattern's `item` class, and the current one, `.item:has(> [aria-current='page'])`, colours it `var(--dy-color-border-primary)`: the same width and colour as Navigation.Item's current bar (navigation D17), so the two read as one language. The footer has no fill of its own, so the bar sits on the page surface, the same pair Navigation's bar is checked against (1.4.11, A11Y-08). The selector reads the attribute, so the bar can't drift from the semantics (CSS-11, `:has()` over a JS-injected class). In forced colours, the resting border is `Canvas` and the current one `Highlight`, as Navigation.Item does it (navigation D17, CSS-08), so the bar stays visible and the others stay hidden. The link's own text, hover and focus are Anchor's, unchanged: the bar is the only current style, as Figma draws it, and it's a shape, not a colour change alone (A11Y-08).
- **D8 · No last-reviewed date.** Accessibility statements often carry one. Figma draws none and the content has no source for a date the build could keep true, so the page has none (Content to confirm C1).
- **D9 · The Markdown twin.** `/accessibility.md`, from one new registry entry in `markdown/pages.ts`: `accessibility: { path: '/accessibility', render: renderAccessibility, title: 'Accessibility' }` (home-sections D9).
  - `markdown/accessibility.ts` exports `renderAccessibility()`, with a sibling test (FS-05). **Shape:** `# Everyone's invited` (the `title`, in its source case), the eyebrow and the lede as paragraphs, then one paragraph per body entry through the existing `prose` helper (about D12), so links are absolute and `mailto:` stays as it is (`absoluteUrl`). Decoration (BrandMark, the accent rule) and the icons have no Markdown.
  - **Test:** as about D12's: every segment's escaped text and every link's absolute `href` in `content/accessibility.ts`, the title, the eyebrow and the lede appear in the output.
  - **Discovery:** the page's `metadata` sets `title` from the registry and `alternates.types['text/markdown']` to `'/accessibility.md'`. `/llms.txt` lists the twin with no change of its own.
- **D10 · Server only, apart from the footer's island.** PageProse and the page are Server Components (home-sections D10). The only client code this spec adds is SiteFooterLinks (D6).

## Patterns

Each pattern follows home-shell D1 to D3: a folder in `apps/portfolio/patterns/`, a module CSS file in `@layer dy.react`, layout through the global compositions joined with `cx`, and its Props list as its whole API. Where this spec gives no gap, the build uses Figma's.

### PageProse

The single-column band of a text page (D2, D5). **Removed by case-study D13:** the page renders `PageLayout` itself.

- **Props:** `intro: PageIntroContent` and `paragraphs: ProseParagraph[]`.
- **Element:** a `<div className="full-bleed">` in PageMain, with block padding `--dy-space-layout-section-block` at both ends, as AboutIntro's and SpeakingIntro's bands (the "Accessibility band" frame).
- **Column:** its one child, a `stack` with `--stack-space: var(--dy-space-xl)` (Figma's 32px), `max-inline-size: var(--dy-size-prose-inline-max)` and `margin-inline: auto`, holding `PageIntro` and a `Prose` of `paragraphs` (Prose's own `l` gap between paragraphs, Figma's 24px).

### SiteFooterLinks

The footer's links, with the current one marked (D6, D7). A `"use client"` pattern, like SiteNavigation. No props: it reads `site.footer.links` and `usePathname()`.

- **Element:** the `<nav aria-label="Footer">` and its `<ul role="list">` cluster, moved from SiteFooter unchanged (home-shell, SiteFooter), with the links' gaps and their centred values under the footer's container query, which still applies, since a container query answers the nearest ancestor container.
- **Links:** each `<li>` holds the same Anchor as before, plus `aria-current={isCurrentPage({ href: link.href, pathname }) ? 'page' : undefined}`.
- **Bar:** the `<li>` border of D7.
- **Utility:** `isCurrentPage` from `patterns/Link/` (D6), with `isCurrentPage.test.ts` beside it. The test pins: an exact match, a trailing `/`, a `?` and a `#` on either side, a case mismatch (`/Accessibility`, `false`), a subpage (`/accessibility/more`, `false`), `/` against `/`, and another site, a `mailto:` and `/rss.xml` (`false`).
- **Export:** from `patterns/index.ts`, as every pattern (home-shell D2).

### SiteFooter (changed)

Renders `SiteFooterLinks` in the end group, before the copyright, where the `<nav>` was. Everything else is unchanged (home-shell, SiteFooter, amended).

### The page

`app/accessibility/page.tsx` renders `<PageMain><PageLayout mainSize="prose"><PageIntro intro={accessibility}><Prose paragraphs={accessibility.body} /></PageIntro></PageLayout></PageMain>` in the root layout's `main` (speaking D8), and exports `metadata` (D9). No primary nav item is current: Accessibility is a footer link only, and that link is current (D6).

## Content

`content/accessibility.ts` holds this copy exactly as typed in Figma, apostrophes included. Links are written `[text](href)` here; in `accessibility.ts` each is a `link` segment (about D2), and `CONTACT_HREF` is the constant from `content/site.ts`, not a literal href (D3).

- **Eyebrow:** "Accessibility".
- **Title:** "Everyone's invited".
- **Lede:** "Accessibility isn't a nice-to-have. It's a requirement, and it's the difference between someone taking part in modern life or being left out of it."
- **Body:**
  1. Think about everything that happens online now: paying taxes, finding a job, a home, a doctor, a community. When a site can't be used with a keyboard, a screen reader or a zoomed-in screen, that isn't a minor bug. It's a locked door. And opening that door for some people never takes anything away from anyone else. Like a crosswalk, everybody gets to use it (and you can still jaywalk).
  2. So this site holds itself to the same bar I push for at work. It's built as a design system aiming for WCAG 2.2 level AA, and in its codebase the accessibility rules win over every other rule. Linters catch what they can, because developers forget and linters don't. Every component is tested by keyboard and with axe in Storybook, and screen reader output gets checked by hand. Pages respect your reduced-motion and high-contrast settings, and each one has a plain Markdown version, too. The whole thing is [open on GitHub](https://github.com/yuschick/daniel-yuschick), so feel free to check my work.
  3. Still, web accessibility isn't all or nothing, and it's never really done. I'm one person, tools only catch so much and I'll miss things. If something here gets in your way, whether it's a control you can't reach, text that's hard to read or a screen reader reading nonsense, please [email me](CONTACT_HREF). Tell me what happened and what you were using, and I'll get it fixed.

## Content to confirm

`accessibility.ts` holds every value below in one place. The build uses the stand-in shown, and Daniel can correct any of them in the spec PR's review.

| #   | What                                                                                                                                               | Stand-in                                                |
| :-- | :------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------ |
| C1  | A last-reviewed date, which many accessibility statements carry (D8).                                                                              | None                                                    |
| C2  | Known gaps aren't listed. The site has no light mode yet (Figma and `@dy/tokens` are dark only), which affects people who need a light background. | Not listed: the feedback paragraph covers what's missed |
| C3  | "email me" is `CONTACT_HREF`, as on Speaking (speaking C1); a Contact page would take it.                                                          | `CONTACT_HREF` (email today)                            |

## Token gaps

None. Every value is a token, and the page needs no raw length: the column is the measure token and the bar is the strong border width.

## Accepted differences

- **The footer.** SiteFooter draws a block-start rule that the frames don't, and at 390 it stacks the logo mark above the quote, as about's and speaking's Accepted differences already record. It's the one shared shell (home-shell, SiteFooter), which this page changes only by its links' current bar (D7). Accepted (Daniel, 2026-12-09).

## Done when

- `pnpm dev` shows Accessibility on `localhost:3000/accessibility` at 390 and 1440, matching the frames within the content's natural reflow and D3's arrow: the eyebrow, `h1`, rule, lede and three paragraphs in one column at the measure, centred, over PageMain's brand mark.
- The footer's Accessibility link has `aria-current="page"` and the primary-coloured bar at both widths. On Home, About and Speaking no footer link is current, and no `<li>` shows a bar; the footer is otherwise unchanged, 4px taller for the reserved bar (D7).
- No primary nav item has `aria-current` on `/accessibility`.
- `curl localhost:3000/accessibility.md` returns `text/markdown` with the title, eyebrow, lede and body, its links absolute and the `mailto:` unchanged. `/llms.txt` lists `/accessibility.md`. The page's head has the `text/markdown` alternate and the title "Accessibility · Daniel Yuschick".
- Keyboard: both prose links and every footer link are reachable in DOM order at both widths.
- axe reports no violations. The outline is one `h1` and no other heading.
- In forced colours the accent rule and the current footer bar stay visible, the other footer items show no bar, and the BrandMark drops out.
- The gates pass (`pnpm turbo run lint check-types build test`, `pnpm format:check`), with Vitest coverage for `isCurrentPage` and the Accessibility renderer, and a `pattern-reviewer` pass finds no violations of this spec or the standards.
