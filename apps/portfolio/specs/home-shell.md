---
page: Home
part: shell
figmaNodes:
  desktop: 340:6542
  mobile: 349:12505
  patterns: 496:2401
---

# Home: the site shell

## Purpose

The frame every page of the portfolio sits in: the page grid, the skip link, the site header, the site footer, and the band and title block each content section uses. It's the first of two Home specs. The second covers the section content (Hero, LogoWall, ServiceItem, CaseStudyCard, the speaking patterns, PluginCard, ArticleCard and ContactRoute), and plugs into the `Section` defined here.

These are **app patterns** in `apps/portfolio`, not `@dy/react` components. They compose the core library and add only layout and app wiring. A pattern moves into the library only once something else reuses it.

## Sources

| What                               | Figma node                                          |
| :--------------------------------- | :-------------------------------------------------- |
| Home, desktop (1440)               | 340:6542                                            |
| Home, mobile (390)                 | 349:12505                                           |
| The shell patterns (Section)       | 496:2401                                            |
| SiteHeader (`width` × `open`)      | 496:2494                                            |
| SiteFooter (`width`)               | 496:2581                                            |
| Section (`background` × `width`)   | 497:2624                                            |
| SectionHeader (`width` × `action`) | 497:2573                                            |
| The page grid                      | the annotation on 340:6542 ("Full-bleed page grid") |

Figma's `width=wide|narrow` variants document how a pattern lays out at each container size. They're never props: the layout responds to its container (D4).

## Decisions

- **D1 · Rules for every pattern.** Each pattern is a Server Component unless it needs the client (D9). It uses only `--dy-*` tokens, `@dy/react` components, `@dy/icons/react` glyphs, `@dy/fonts` and `@dy/css`, under the same `brain/standards/` rules as the library (`CSS-*`, `TS-*`, `RX-*`, `A11Y-*`, `GEN-*`, `FS-*`). Text is a `Typography` or `Heading`, links an `Anchor` or `Navigation.Item`, and no pattern restyles a library component's internals. The one exception is the header's Logo home link, which no Anchor variant fits (see SiteHeader).
- **D2 · Files.** A pattern is a folder in `apps/portfolio/patterns/<PatternName>/` holding `<PatternName>.tsx` and its own `<PatternName>.module.css` (CSS-05), exported from `apps/portfolio/patterns/index.ts`. Its styles are in `@layer dy.react` (CSS-02).
- **D3 · Layout is CSS.** The global compositions in `apps/portfolio/styles/compositions.css` (`stack`, `cluster`, `grid`, `switcher`) are joined with the pattern's module class through the app's `cx`, as in `cx('cluster', styles.actions)`. They're configured through their custom properties (`--stack-space`, `--cluster-space`, `--cluster-justify`, `--grid-min`, `--switcher-threshold`) in the pattern's module. Visual order is always DOM order: no `order`, no reversed directions (A11Y-06).
- **D4 · Respond to the container, not the viewport.** A layout change (the header's collapse, a row becoming a column) happens when the content no longer fits. It uses an intrinsic composition, such as `switcher` or `cluster`, or an `@container` query at a raw `rem` threshold measured from the content. Viewport `@media` breakpoints are never used for layout. Spacing that varies with width comes from the fluid layout tokens (`--dy-space-layout-page-inline`, `--dy-space-layout-section-block`), not from queries.
- **D5 · The page grid owns the gutter.** This is Daniel's annotation on 340:6542. The page is a three-column grid:

  ```css
  grid-template-columns:
    [full-start] minmax(var(--dy-space-layout-page-inline), 1fr)
    [content-start] min(
      var(--dy-size-page-inline-max),
      100% - 2 * var(--dy-space-layout-page-inline)
    )
    [content-end] minmax(var(--dy-space-layout-page-inline), 1fr)
    [full-end];
  ```

  Children sit in `content` by default. A full-bleed child spans `full` and uses `grid-template-columns: subgrid` to lay its own children back into `content`. No pattern has inline padding for the gutter (Josh W. Comeau, [Full-Bleed Layout Using CSS Grid](https://www.joshwcomeau.com/css/full-bleed/)). The grid lines are named because `defensive-css/require-named-grid-lines` requires it. The side columns' `minmax()` minimum keeps the gutter when the content column is at its cap.

- **D6 · Full-bleed patterns.** `SiteHeader`, `Section` and `SiteFooter` each span `full` and subgrid their content into `content`.
  - Section does so because its brand background and its divider reach the viewport edges (the "Full-bleed" annotations).
  - SiteHeader does so because it's sticky: its surface must cover the whole width that content scrolls under, or the content would show beside it on screens wider than the content cap. Its content still sits in the content column, as the annotation requires.
  - SiteFooter does so for consistency with the others. It has no background of its own.
- **D7 · Landmarks.** One `<header>` (banner), one `<main id="main">`, one `<footer>` (contentinfo), the primary `<nav aria-label="Primary">` and a footer `<nav aria-label="Footer">`. Every content section is a `<section aria-labelledby>` pointing at its SectionHeader's `h2`. The page has exactly one `h1`, which belongs to the page's content (the Hero on Home), not to the shell.
- **D8 · A skip link.** WCAG 2.2 AA includes 2.4.1 (Bypass Blocks), and the sticky header repeats on every page. So the first focusable element is a "Skip to content" link to `#main`, visually hidden until focused (A11Y-07). The `main` element takes `tabIndex={-1}` so the link moves focus, not just the scroll position.
- **D9 · Client islands.** Only two pieces of the shell run on the client, and both are server-rendered too, so their HTML is complete before hydration:
  - `SiteNavigation`, a wrapper that passes `usePathname()` to `Navigation`'s `currentPath`, so `aria-current` comes from the URL and is in the server HTML.
  - The narrow header's menu, which is `@dy/react`'s `Popover` (already `"use client"`). It opens through the native `popover` attribute, so it works before hydration.
- **D10 · Links.** `apps/portfolio/patterns/Link/Link.tsx` adapts Next's `Link` to `Anchor`'s and `Navigation.Item`'s `as` prop (`AnchorAsProps`). Every internal link passes `as={Link}`, for prefetching. External links stay a plain `<a>` (`as` omitted). An external link gets a trailing `ArrowUpRightIcon`, with the off-site meaning in its text (A11Y-08: no meaning by icon alone).
- **D11 · Sticky header and focus.** The header is `position: sticky` at the top. `html` gets `scroll-padding-block-start` equal to the header's block size, so a focused or linked-to element is never hidden under it (A11Y-07, 2.4.11). The header's block size is fixed by its content (one row at both widths), so the value is a custom property set beside the header styles, not a measurement in JavaScript.
- **D12 · Motion.** The shell has no motion of its own. Anything animated (the Navigation.Item underline, the Popover) is the library component's, and already respects `prefers-reduced-motion`.
- **D13 · One block rhythm for sections.** Every Section has the same block padding, title space included (Daniel, 2026-12-07). Figma's per-title wrapper padding is folded into Section, and Good company gets the same space as the others.
- **D14 · "See all" links sit in the SectionHeader at every width.** There's one DOM order, and focus order matches visual order (A11Y-06; Daniel, 2026-12-07). On narrow containers the link stacks under the description at its natural width.
- **D15 · Content comes from one source.** The shell's text and links (nav routes, the CTA, the footer links, the quote) live in `apps/portfolio/content/site.ts`, a typed object the patterns read. They don't hardcode it in JSX, so the page and its later `/index.md` twin render the same data.

## Patterns

### Page

The root layout's frame, in `app/layout.tsx`, not a pattern folder. It's the element that carries the page grid (D5).

- **DOM:** `<body>` → the skip link (D8) → `SiteHeader` → `<main id="main" tabIndex={-1}>` → the page content → `SiteFooter`.
- **Grid:** `body` is the page grid (D5) in `styles/base.css`'s `dy.base` layer, with one `auto 1fr auto` row track for the header, main and footer, and a block size of at least `100dvb`, so the footer sits at the bottom of a short page. `main` spans `full` and subgrids its columns, so each Section inside it can be full-bleed.
- **Skip link:** a `SkipLink` pattern: an `Anchor` (`variant="filled"`, `intent="brand"`, `size="s"`) to `#main` with the text "Skip to content". It's visually hidden with the clip technique until `:focus-visible`, then shown fixed at the inline start of the viewport, above the header (`z-index` above the header's).
- **Metadata:** `lang="en"` and the title template (`%s · Daniel Yuschick`, with "Daniel Yuschick" as the default) live in the root layout's `metadata`.

### SiteHeader

The banner: Logo, primary navigation and the "Let's talk" call to action. It's sticky and translucent, and it collapses into a menu when its content doesn't fit.

- **Element:** `<header>`, full-bleed (D6), sticky at the top (D11).
- **Surface:** `background-color: var(--dy-color-surface-page)` with a `backdrop-filter` blur. The block padding is `--dy-space-m`, with no inline padding (D5). Figma has no tokens yet for the translucency or the blur amount (see Token gaps). Until they exist, the surface is opaque and the blur is omitted, so no raw value enters the CSS.
- **Anatomy (wide):** a `cluster` with `--cluster-justify: space-between` and gap `--dy-space-m`, holding:
  1. The home link: a Next `<Link href="/">` wrapping `Logo` (`lockup="full"`, `size="s"`), not an `Anchor` (D1). The Logo has no text, so the link takes `aria-label="Daniel Yuschick, home"`. Its focus indicator is its own: `outline: var(--dy-border-width-focus) solid var(--dy-color-border-focus)` on `:focus-visible`, with `border-radius: var(--dy-border-radius-rounded-focus)` (A11Y-07).
  2. The actions, a `cluster` with gap `--dy-space-xl`:
     - `SiteNavigation` (D9): `Navigation aria-label="Primary"` with one `Navigation.Item as={Link}` per route in `site.navigation`.
     - The CTA: an `Anchor` (`variant="filled"`, `intent="brand"`, `size="s"`, `as={Link}`), outside the `<nav>`, to `site.cta.href`.
     - A reserved spot for a future theme toggle beside the CTA. Nothing renders there yet.
- **Anatomy (narrow):** the home link with `Logo` (`lockup="mark"`, `size="s"`), and a `Popover` whose `Popover.Trigger` renders an `IconButton` (`MenuIcon`, `aria-label="Menu"`; it swaps to `XIcon` while open through the trigger's state). `Popover.Content` spans the header's content box and holds a second `SiteNavigation` (stacked), then the CTA (`size="m"`, full inline size), `--dy-space-l` apart. The panel's surface, border, radius and shadow are Popover's own.
- **Collapse:** the header's inner wrapper is `container-type: inline-size`. Below the threshold, the wide actions are `display: none` and the menu shows; above it, the reverse. The threshold is a raw `rem` measured from the wide content (Logo, four nav items, the CTA and the gaps), about `52rem`. Pick the exact value from the rendered content, so that the wide row never wraps. Both `display: none` branches leave the hidden copy out of the accessibility tree, so there's only ever one primary nav to a screen reader.
- **Routes (`site.navigation`):** Work `/work`, Speaking `/speaking`, Writing `/writing`, About `/about`. On Home none is current. Those pages don't exist yet, so these links 404 until they're built.
- **CTA (`site.cta`):** "Let's talk" → `mailto:daniel.yuschick@gmail.com` until a Contact page exists, then `/contact`, per Figma's annotation on the CTA. Because the href lives in `site.ts` (D15), the switch is a one-line content change.

### SiteFooter

The contentinfo: the brand mark, a quote, the footer links and the copyright.

- **Element:** `<footer>`, full-bleed (D6), with block padding `--dy-space-layout-section-block` and a block-start border `--dy-border-width-default solid --dy-color-border-subtle`.
- **Anatomy:** a `cluster` with `--cluster-justify: space-between` and gap `--dy-space-m`. On a narrow container it wraps, and the items centre (`--cluster-justify: center`, `text-align: center`, through an `@container` query at the width where the wide row would wrap):
  1. The brand: a `cluster` with gap `--dy-space-l` holding `Logo` (`lockup="mark"`, `size="m"`, decorative with `aria-hidden`, since the quote and copyright carry the name), and the quote as `Typography` (`size="s"`, `intent="subtle"`) from `site.footer.quote`, a `<p>` whose text keeps its quotation marks (Typography has no `q` element). The quote wraps; it never overflows (Figma's narrow frame overflows by 12px, which the code fixes).
  2. `<nav aria-label="Footer">` with a `<ul>` as a `cluster` (gap `--dy-space-l`; `--dy-space-s` inline and `--dy-space-xs` block on narrow). Each item is an `Anchor` (`variant="ghost"`, `intent="subtle"`, `size="s"`): Media kit `/media-kit`, Contact `/contact`, Accessibility `/accessibility`, RSS `/rss.xml`, LinkedIn `https://www.linkedin.com/in/danielyuschick` and GitHub `https://github.com/yuschick`. The last two are external (D10).
  3. The copyright: `Typography` (`size="s"`, `intent="subtle"`) "© {year} Daniel Yuschick", where the year comes from the build date.

### Section

The band a content section sits in.

- **Element:** `<section aria-labelledby={headingId}>`, full-bleed (D6), with its children in `content`.
- **Props:** `background?: 'default' | 'brand'` (default `default`), `divider?: boolean` (default `false`), `headingId: string` (the SectionHeader's `h2` id, which Section uses for `aria-labelledby`), `children`, and `className` for the page's own layout. This follows Figma's variant and boolean names (PROP-01).
- **Spacing:** block padding is one rule for every Section (D13): `padding-block: calc(var(--dy-space-layout-section-block) + var(--dy-space-2xl)) var(--dy-space-layout-section-block)`. That's 96px / 48px at 1440 and 80px / 32px at 390, as Figma's Section 497:2624 stacks the two tokens. The block-start space is the band's plus its title space, so SectionHeader has no padding of its own. The children are a `stack` with `--stack-space: var(--dy-space-2xl)`.
- **Brand:** `background="brand"` sets `background-color: var(--dy-color-surface-brand)` across the full bleed, and adds the decorative initials mark (`Logo lockup="mark"` behind the content, `aria-hidden`, clipped with `overflow: clip` on the section) per Figma's "Breakout background" stand-in. Never an absolutely positioned background layer outside the section. Text on brand uses the intents Figma binds there (e.g. `strong` for the description).
- **Divider:** `divider` adds a full-bleed block-start border (`--dy-border-width-default solid --dy-color-border-subtle`).

### SectionHeader

A section's title block: the `h2`, an accent rule, a description and an optional action.

- **Props:** `id: string` (on the `h2`), `title: string`, `description?: string`, and one optional `action`: `{ kind: 'link' | 'ask'; label: string; href: string }`. On a `brand` Section it reads the background from its parent through a `data-background` attribute, never through a prop (D1).
- **Anatomy:** a `switcher` (row, then column when the container is too narrow for the title and the action side by side), gap `--dy-space-l`, holding:
  1. The title block, a `stack` with `--stack-space: var(--dy-space-s)`:
     - `Heading as="h2" size="m" intent="strong"` with the `id`.
     - The accent rule: a decorative element (`aria-hidden`, or a CSS pseudo-element) with `inline-size: 4rem`, `block-size: var(--dy-border-width-strong)` and `background-color: var(--dy-color-border-primary)`.
     - The description: `Typography size="l" intent="subtle"` (`strong` on brand).
  2. The action, aligned to the block end on wide:
     - `link`: an `Anchor` (`variant="ghost"`, `intent="strong"`, `size="m"`, `iconTrailing={ArrowRightIcon}`) at its natural width (D14).
     - `ask`: an `Anchor` (`variant="filled"`, `intent="brand"`, `size="m"`; `intent="strong"` on brand). It's full width on narrow, as the action pass decided.
- The sizes of the two asks differ in Figma ("Invite me to speak" is `l`, "Commission an article" `m`). The spec uses `m` for both, for consistency; Daniel can change it in review.

## Token gaps

Nothing here is invented. Where Figma has no token, the code leaves the effect out until one exists.

1. **Header translucency.** There's no translucent page surface, so the header is opaque `--dy-color-surface-page` (as Figma's final header is).
2. **Backdrop blur amount.** There's no blur token, so there's no `backdrop-filter` until one exists.
3. **Accent rule length.** `4rem` is a raw length on `inline-size`, which the shared Stylelint config allows. It's a content-driven size, like D4's thresholds.
4. **Section block-start padding.** No one token equals it, so it's `calc()` of two (see Section). A dedicated layout token would replace the `calc()`.

## Done when

- `pnpm dev` shows the shell on `localhost:3000`: the header, an empty `main` with placeholder Sections and SectionHeaders for Home's seven sections, and the footer. It works at 390 and 1440, with the header collapsing at its threshold.
- Keyboard: Tab reaches the skip link first, and Enter moves focus into `main`. The menu opens with Enter and closes with Escape, returning focus to its trigger (Popover's own behaviour). Nothing focused is hidden under the sticky header.
- axe reports no violations, the landmarks are as in D7, and the heading outline has no skipped levels.
- In forced colours the header, footer, dividers and accent rule stay visible.
- The full gates pass (`pnpm turbo run lint check-types build test`, `pnpm format:check`), and a `pattern-reviewer` pass finds no violations of this spec or the standards.
