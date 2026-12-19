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
| Site icons and share image         | 510:2602 (Favicon 510:2603, Share image 510:2611)   |

Figma's `width=wide|narrow` variants document how a pattern lays out at each container size. They're never props: the layout responds to its container (D4).

## What the build starts from

The foundation (`feat/portfolio-foundation`) provides `@dy/css`'s global styles, `styles/base.css` (the app's `dy.base` element defaults), `styles/compositions.css` (`stack`, `cluster`, `grid`, `switcher`) and `utils/cx.ts`. The shell build branches from it, and adds `@dy/icons` as a workspace dependency of `apps/portfolio`, alongside `@dy/react` and `@dy/css`.

## Decisions

- **D1 · Rules for every pattern.** Each pattern is a Server Component unless it needs the client (D9). It uses only `--dy-*` tokens, `@dy/react` components, `@dy/icons/react` glyphs, `@dy/fonts` and `@dy/css`, under the same `brain/standards/` rules as the library (`CSS-*`, `TS-*`, `RX-*`, `A11Y-*`, `PROP-*`, `GEN-*`, `FS-*`).
  - Text is a `Typography` or `Heading`, and links are an `Anchor` or `Navigation.Item`. The one exception is the header's Logo home link, which no Anchor variant fits (see SiteHeader).
  - A pattern's **Props** list below is its whole API. A pattern takes no native attributes and no `ref`, so TS-01's native extension and RX-01's and RX-10's `ref`/`htmlAttributes`/`mergeProps` shape don't apply. This spec is the more specific rule. A pattern renders once, in this app, so a prop or `ref` is added to its list here only when a page needs it.
  - Library components take no `className` or `style` (their types drop both). So a pattern never styles a library component itself. Size, position, alignment and visibility go on a wrapper element the pattern owns, or come from the parent's layout, such as a `stack`'s default `align-items: stretch`, which gives an Anchor the full inline size (the 2026-12-01 action pass).
- **D2 · Files.** A pattern is a folder in `apps/portfolio/patterns/<PatternName>/` holding `<PatternName>.tsx` and its own `<PatternName>.module.css` (CSS-05), exported from `apps/portfolio/patterns/index.ts`. Its styles are in `@layer dy.react` (CSS-02). Every hook and utility has a sibling test (FS-05). A pattern's logic, such as `isAppRoute` and `isOtherSite`, is a sibling utility file with its own test. A pattern has no `<PatternName>.test.tsx`, because FS-05 puts component tests in stories and the app has no Storybook. Tests are run by the app's Vitest setup (`apps/portfolio/vitest.config.mjs`, mirroring `@dy/react`'s), which `pnpm turbo run test` includes (Daniel, at the build).
  - **Amended: no barrel (2026-12-14).** `patterns/index.ts` is gone. Importing one pattern through it pulled every pattern's CSS and client code into every page, so a pattern is imported from its own folder, `@portfolio-patterns/<PatternName>`.
  - **Amended: promoted patterns (2026-12-14).** Announcer, Badge, Blockquote (Quote here), Breadcrumbs, Callout (Notice), CodeBlock, CopyButton, Disclosure, Pagination, ScrollRegion, Select, SkipLink, Table (DataTable), Textarea and TextField are `@dy/react` components now, and the app's copies and the Field they shared are deleted. This holds wherever a page spec describes one as an app pattern: its own spec in `packages/react/specs/` is the contract.
  - **Amended: merged patterns (2026-12-14).** The eyebrow and the accent rule are the Eyebrow and AccentRule patterns. A disclosure of key points is KeyPoints. Contact's call to action is `PageAction variant="outlined"`, and Profiles renders its own PageAside.
- **D3 · Layout is CSS.** The global compositions are joined with the pattern's module class through `cx`, as in `cx('cluster', styles.actions)`, and configured by their custom properties in the pattern's module:
  - `stack`: `--stack-space`.
  - `cluster`: `--cluster-space` (a `gap` value, so it can hold two tokens, row then column, such as `var(--dy-space-xs) var(--dy-space-s)`), `--cluster-justify` and `--cluster-align`.
  - `grid`: `--grid-space` and `--grid-min`.
  - `switcher`: `--switcher-space` and `--switcher-threshold`.

  Visual order is always DOM order: no `order` and no reversed directions (A11Y-06).

- **D4 · Respond to the container, not the viewport.** A layout change happens when the content no longer fits. It uses an intrinsic composition, such as `switcher` or `cluster`, or an `@container` query at a raw `rem` threshold measured from the content. The shell adds no viewport `@media` queries for layout. Spacing that varies with width comes from the fluid layout tokens (`--dy-space-layout-page-inline`, `--dy-space-layout-section-block`). The library's own viewport queries (Popover's 48rem panel fill, Navigation's 58rem compact gaps) are the library's, and the header aligns with them (see SiteHeader).
- **D5 · The page grid owns the gutter.** This follows Daniel's annotation on 340:6542. A new global composition, `page-grid`, goes in `styles/compositions.css`:

  ```css
  .page-grid {
    display: grid;
    grid-template-columns:
      [full-start] minmax(var(--dy-space-layout-page-inline), 1fr)
      [content-start] min(
        var(--dy-size-page-inline-max),
        100% - 2 * var(--dy-space-layout-page-inline)
      )
      [content-end] minmax(var(--dy-space-layout-page-inline), 1fr)
      [full-end];

    & > * {
      grid-column: content;
    }

    & > .full-bleed {
      display: grid;
      grid-column: full;
      grid-template-columns: subgrid;

      & > * {
        grid-column: content;
      }
    }
  }
  ```

  The `subgrid` line carries a GEN-01 suppression: `/* stylelint-disable-next-line defensive-css/require-named-grid-lines -- subgrid inherits the parent's named lines, which the rule doesn't recognize; TODO: exempt subgrid upstream in stylelint-plugin-defensive-css */`. It's a false positive: the rule rejects any value whose first token isn't a `[name]`, and `subgrid` has none of its own.

  Children sit in `content` by default. A `full-bleed` child spans `full` and lays its own children back into `content` through `subgrid`, which keeps the named lines. No pattern has inline padding for the gutter (Josh W. Comeau, [Full-Bleed Layout Using CSS Grid](https://www.joshwcomeau.com/css/full-bleed/)). The lines are named because `defensive-css/require-named-grid-lines` requires it. The side columns' `minmax()` minimum keeps the gutter when the content column is at its cap.

- **D6 · Where the grid applies.** `body` is a flex column, not a grid: a sticky header needs a page-tall containing block, and a grid row would be exactly the header's own height. `SiteHeader`, `main` and `SiteFooter` are each a `page-grid`. **Amended (media-kit D9):** `<body>`'s content sits inside Announcer, which renders the site's two live regions first. Announcer adds no wrapping element, and its regions are absolutely positioned, so the shell's elements stay `body`'s flex items.
  - Inside `main`, each `Section` is a `full-bleed` child. Its brand background and its divider reach the viewport edges (the "Full-bleed" annotations), and its content sits in `content`.
  - The header's surface spans the full width, because it's sticky. Content scrolls under it, and would show beside it on screens wider than the content cap. Its content still sits in the content column, as the annotation requires.
- **D7 · Landmarks.** One `<header>` (banner), one `<main id="main">`, one `<footer>` (contentinfo), the primary `<nav aria-label="Primary">` and a footer `<nav aria-label="Footer">`. Every content section is a `<section aria-labelledby>` pointing at its own `h2`. The page has exactly one `h1`, which belongs to the page's content (the Hero on Home), not to the shell.
- **D8 · A skip link.** WCAG 2.2 AA includes 2.4.1 (Bypass Blocks), and the sticky header repeats on every page. So the first focusable element is a "Skip to content" link to `#main`, visually hidden until focused (A11Y-07). The `main` element takes `tabIndex={-1}` so the link moves focus, not just the scroll position.
- **D9 · Client islands.** Only five pieces of the shell run on the client, and all are server-rendered too, so their HTML is complete before hydration (the third added by accessibility D6, the fourth by D18, the fifth by D20):
  - `SiteNavigation`, a wrapper that passes `usePathname()` to `Navigation`'s `currentPath`, so `aria-current` comes from the URL and is in the server HTML.
  - `SiteMenu`, the narrow header's menu: a `"use client"` pattern that owns the `Popover`, its trigger's `render` function, the second `SiteNavigation` and the menu CTA. A Server Component can't pass a function prop (`Popover.Trigger`'s `render`) to a Client Component, so the whole menu is one island. The Popover opens through the native `popover` attribute, so it works before hydration.
  - `SiteFooterLinks`, the footer's links, which reads `usePathname()` so the footer link to the current page gets `aria-current="page"` in the server HTML (accessibility D6, D7).
  - `HomeLink`, the header's Logo link, which watches the scroll to play the Logo's animation (D18) and scrolls Home to its top (D19). It works as a plain link before hydration.
  - `ThemeToggle`, the light and dark switch (D20).
- **D10 · Links.** `apps/portfolio/patterns/Link/Link.tsx` adapts Next's `Link` to `Anchor`'s and `Navigation.Item`'s `as` prop (`AnchorAsProps`). It renders Next's `Link`, for prefetching, only for an app route: an `href` that starts with `/` but not `//`, and whose path has no file extension. Everything else is a plain `<a>`: other sites (`https:`, `//host`), `mailto:`, in-page fragments (`#main`) and files such as `/rss.xml`. So every link passes `as={Link}`, and the adapter decides. A link to another site gets a trailing `ArrowUpRightIcon`. Its text names the destination ("LinkedIn", "GitHub"), so the icon is decorative (A11Y-08). A `mailto:` link gets no icon, because it opens the mail client, not another site. Links open in the same tab.
- **D11 · Sticky header and focus.** The header is `position: sticky` at the block start, with `z-index: 1`. Its row has a fixed block size, `min-block-size: var(--dy-size-component-m)` (Figma's 44px), with `--dy-space-m` block padding.
  - So that a focused or linked-to element is never hidden under it (A11Y-07, 2.4.11), `styles/base.css` sets `html { scroll-padding-block-start: var(--site-header-space-scroll-offset); }`.
  - `--site-header-space-scroll-offset` is `calc(var(--dy-size-component-m) + 2 * var(--dy-space-m) + var(--dy-space-2xs))`, declared on `:root` in `base.css`. The `2xs` covers the header's 1px border and a Navigation.Item a pixel taller than the row (measured at 78px), with a little room. It's global because a custom property can't reach `html` from a module.
  - There's no z-index token, so the shell's two layers are raw integers: the header `1`, the revealed skip link `2`.
- **D12 · Motion.** The shell has no motion of its own. Anything animated (the Navigation.Item underline, the Popover, the Logo) is the library component's, and already respects `prefers-reduced-motion`. The shell only decides when the Logo plays (D18).
- **D13 · One block rhythm for sections.** Every Section has the same block padding, title space included (Daniel, 2026-12-07), and the same at both ends (Daniel, 2026-12-08: Figma's last row adds `2xl` below, as the Content frame adds it above). Figma's per-title wrapper padding is folded into Section, and Good company gets the same space as the others. **Amended (Daniel, 2026-12-12):** where two sections meet with no brand fill or divider between them, the second one's block-start padding is `--dy-space-layout-section-block`. The gap is then 144px at 1440 and 112px at 390, as Figma draws it and as it is between a page's intro and its first section, where the two full paddings made 192px and 160px. It applies to Home's Systems I've led and I write about design systems, and Speaking's Past events. A section beside a fill or a divider keeps the same padding at both ends.
- **D14 · "See all" links sit in the section's header at every width.** There's one DOM order, and focus order matches visual order (A11Y-06; Daniel, 2026-12-07). On narrow containers the link stacks under the description at the full inline size, like every other action (Daniel, 2026-12-08).
- **D15 · Content comes from one source.** The shell's text and links live in `apps/portfolio/content/site.ts`, a typed object the patterns read: the nav routes, the CTA, the footer links and their labels, the quote, and the name the copyright and the home link's label use. The patterns don't hardcode them in JSX, so the page and its later `/index.md` twin render the same data. Interface strings that belong to the pattern, not the page, stay in the pattern: the landmark labels ("Primary", "Footer"), "Menu", "Skip to content", the ", home" suffix and the copyright's "©" format.
- **D16 · Section owns its header.** Section renders its SectionHeader from its own props. So the `h2`'s id and the section's `aria-labelledby` come from one `id` prop and can't drift, and Section tells SectionHeader how to render on its fill. Section passes `isInverse` when its `background` is `brand`: SectionHeader's prop describes its own appearance, not its surroundings (PROP-03, whose approved example is `inverse`). Figma's SectionHeader stays a separate pattern, which Section composes.

- **D17 · Icons and share image.** Each comes from a frame in Figma's "Site icons & share image" section and is exported, never hand-drawn. They're Next file conventions, so Next writes their tags:
  - **Favicon:** the Logo mark (`lockup=mark`, `text/strong`) on `surface/brand` in a 512 frame, scaled up so the frame crops its tall strokes, which keeps it bold at 16 px. It ships as `app/icon.svg`, `app/favicon.ico` (16 and 32 px), `app/apple-icon.png` (180 px) and the manifest's `public/icon-192.png` and `icon-512.png` (`app/manifest.ts`). An exported asset can't read a CSS custom property, so these files carry the tokens' resolved values. When a token changes, they're re-exported from the frame.
  - **Share image:** `app/opengraph-image.png`, 1200 × 630, which is the size Open Graph, LinkedIn and X agree on. It's a PNG because it's flat color and type, which a PNG keeps sharp at a smaller size than a JPEG. Its alt text is in `opengraph-image.alt.txt` (A11Y-08). `twitter.card` is `summary_large_image`, and X falls back to the Open Graph image. `metadataBase` is `site.url` (`https://danielyuschick.com`), so the image's URL is absolute.
  - `metadata.description` and the manifest read `site.description` (D15).

- **D18 · The easter egg.** Scrolling back to the top of a page plays the header Logo's animation once (`logo/D16`; Daniel, 2026-12-13, over playing it on hover). It's decoration: nothing is announced, nothing depends on it, and Logo plays nothing under reduced motion.
  - It plays only after the reader has scrolled down at least one viewport height on that page. So it never plays on load, after a small scroll near the top, or on a page too short to scroll that far.
  - Following a link also lands at the top, but of another page, so it doesn't count. The hook compares the path it was scrolled on with the path at the top.
  - `useReturnsToTop` counts the returns, and the count is the Logos' `key`, so each return replays the animation. Only the Logos remount, never the link, so focus stays where it is. A return while the animation is still playing starts it again.
- **D19 · The Logo scrolls Home to its top.** Next doesn't scroll when a link leads to the page already open, so on Home the Logo did nothing (Daniel, 2026-12-13). On Home, HomeLink's `onNavigate` scrolls to the top itself. That counts as a return (D18), so it can play the animation too. A modified click, such as opening a new tab, doesn't call `onNavigate`, so it doesn't scroll.
- **D20 · Light and dark (Daniel, 2026-12-14).** The site follows the device, and `ThemeToggle` switches it by hand.
  - **How a theme applies:** `base.css` sets `color-scheme: light dark` on `:root`, and every themed token is a `light-dark()` value. The toggle sets `data-color-scheme` on `<html>`, which pins `color-scheme`. No component knows the theme.
  - **The button:** one `IconButton` (`variant="ghost"`, `intent="subtle"`). Its icon and name say what pressing it does: a sun and "Switch to light theme" on dark, a moon and "Switch to dark theme" on light. The name changes, so there's no `aria-pressed`. A single button, not a segmented control, because there are two themes.
  - **The turn (Daniel, 2026-12-14).** The sun and moon sit a quarter turn apart on one wheel, with its hub just below the icon, so one sets as the other rises. `ThemeIcon`'s CSS turns it, with the `slow` and `base` durations, and `IconButton` is unchanged. Only the glyphs move: the page's colors switch at once. Under reduced motion the glyph does too (CSS-03).
  - **Following the device again:** choosing the device's own theme removes the attribute and the saved choice, so there's no third "System" option. A pinned theme stays when the device changes.
  - **Memory:** the choice is in `localStorage` as `color-scheme`, and other open tabs follow it. If the browser blocks storage, the toggle still works for the visit.
  - **No flash:** an inline script in `<head>` pins a saved theme before the first paint. A cookie read on the server would stop every page being static. Both glyphs are in the HTML, and `light-dark()` strokes show one, so the icon is right before hydration too. The name is corrected at hydration, when the button starts working.
  - **Without JavaScript** the button is hidden (`@media (scripting: none)`), and the site follows the device.
  - **A part that keeps one theme** takes the same attribute: `base.css` gives it that theme's surface and text color. The 404's content uses it (not-found D3).
- **D21 · Security headers (2026-12-14).** `next.config.js` sends a Content Security Policy, `Permissions-Policy`, `Referrer-Policy` and `X-Content-Type-Options` with every response, and not `X-Powered-By`. The policy allows only this site, plus CodePen and Vimeo in frames (article D21), and no site may frame this one. Scripts keep `'unsafe-inline'`: a nonce needs a request, and every page but Contact is prerendered. An embed from a new site needs its origin added to `frame-src`.
- **D22 · Images for each theme (Daniel, 2026-12-19).** The case study heroes and the plugin covers have a dark and a light version, `{ dark, light }`, and `ThemedImage` shows the one for the theme on screen.
  - **Not `<picture>`:** a `<source>`'s `media` only reads the device's theme, so it would ignore `ThemeToggle` (D20). Rewriting it in JavaScript would come too late for a pinned theme: the wrong image would already be downloading.
  - **How:** both `<img>`s are in the HTML, and CSS gives the other theme's one `display: none`, for the device's theme and the pinned one. So the first paint is right, the pages stay static, and only one `alt` is read out.
  - **Loading:** both are lazy, even a hero, because a hidden lazy image is never fetched and a hidden eager one is. A hero keeps `fetchPriority="high"`. The other version downloads when the theme changes.
  - **Markdown twins** link the dark version.

## Patterns

### Page

The root layout's frame, in `app/layout.tsx`, not a pattern folder.

- **DOM:** `<body>` → the skip link (D8) → `SiteHeader` → `<main id="main" tabIndex={-1} className="page-grid">` → the page content → `SiteFooter`.
- **Body:** in `styles/base.css`: `display: flex`, `flex-direction: column` and `min-block-size: 100dvb`. `main` takes `flex: 1` so the footer sits at the bottom of a short page (D6), and `align-content: start` so its rows hug their content instead of stretching to fill that space.
- **Skip link:** a `SkipLink` pattern. A wrapper `<div>` holds an `Anchor` (`variant="filled"`, `intent="brand"`, `size="s"`, `as={Link}`) to `#main` with the text "Skip to content".
  - The wrapper is visually hidden with the clip technique and `position: absolute`, so it's out of the flex flow.
  - On `:focus-within` it's shown `position: fixed` at the block start and inline start of the viewport, inset by `--dy-space-xs`, with `z-index: 2` (D11).
- **Metadata:** `lang="en"` and the title template (`%s · Daniel Yuschick`, with "Daniel Yuschick" as the default) live in the root layout's `metadata`. Next doesn't apply a layout's template to the page in its own folder, so Home sets its whole title, "Daniel Yuschick · Design Systems Architect", from `site.name` and `site.jobTitle`: search results show it, and "Home" says nothing there (Daniel, 2026-12-18; "Home · Daniel Yuschick" before).

### SiteHeader

The banner: Logo, primary navigation and the "Let's talk" call to action. It's sticky, and it collapses into a menu when its content doesn't fit.

- **Element:** `<header className="page-grid">`, sticky (D11), with a frosted `--dy-color-surface-page` surface, `--dy-space-m` block padding and no inline padding (D5).
  - A transparent `border-block-end` at `--dy-border-width-default` keeps its edge visible over scrolling content in forced colors (CSS-08).
  - **Frosted glass (Daniel, 2026-12-14).** Two pseudo-elements sit behind the content: a `backdrop-filter: blur(var(--dy-space-m))`, and over it the page surface at `opacity: 0.8`. The blur is twice the header's height with its lower half masked away, so it also takes in what's about to pass under the header. At 80%, the header's text measured at least 6.46:1 over every page, in light and dark (A11Y-08).
    - It's opaque without `backdrop-filter`, and under `prefers-reduced-transparency: reduce`, `prefers-contrast: more` and forced colors.
    - Some Safari versions ignore a custom property in the prefixed `-webkit-backdrop-filter` (WebKit bug 297620). They show the tint without the blur, and the text keeps its contrast.
- **Content:** one inner wrapper in the content column, `container-type: inline-size`, holding the home link, then the wide actions, then the menu.
- **Home link:** the `HomeLink` island (D9, D18, D19): a Next `<Link href="/">` wrapping `Logo`, not an `Anchor` (D1). It uses `lockup="full"` (`size="s"`) on wide and `lockup="mark"` (`size="s"`) on narrow, with only one shown (see Collapse).
  - It takes `aria-label="Daniel Yuschick, home"`. That's needed because the mark lockup has no visible text. For the full lockup, the label starts with the visible "Daniel Yuschick", so it meets 2.5.3 (Label in Name).
  - Its focus indicator is its own: `outline: var(--dy-border-width-focus) solid var(--dy-color-border-focus)` on `:focus-visible`, with `border-radius: var(--dy-border-radius-rounded-focus)` (A11Y-07).
- **Wide actions:** a `cluster` with gap `--dy-space-xl`:
  - `SiteNavigation` (D9): `Navigation aria-label="Primary"` with one `Navigation.Item as={Link}` per route in `site.navigation`.
  - The CTA: an `Anchor` (`variant="filled"`, `intent="brand"`, `size="s"`, `as={Link}`), outside the `<nav>`, to `site.cta.href`.
  - `ThemeToggle` (D20), between the navigation and the CTA. It and the CTA share a `cluster` with gap `--dy-space-xs`.
- **Narrow actions:** the same cluster, where `ThemeToggle` sits beside the menu instead of inside its panel, so switching is always one press. There's one toggle at every width, not two copies.
- **Menu (narrow):** the `SiteMenu` island (D9):
  - A `Popover` with `placement="bottom-end"`.
  - Its `Popover.Trigger` renders an `IconButton` with `aria-label="Menu"`, `variant="ghost"` and `intent="subtle"`, as Figma's SiteHeader draws it and Popover's own menu-trigger story uses (IconButton's defaults would make it a filled brand button). The icon is `MenuIcon`, or `XIcon` while the trigger's state is `isOpen`.
  - Its `Popover.Content` holds a `stack` with `--stack-space: var(--dy-space-l)`: a second `SiteNavigation` (Navigation stacks itself inside a popover), then the CTA at `size="m"`. The stack stretches the CTA to the full inline size.
  - The menu closes itself when it stops being displayed. Above the collapse it's `display: none`, but a native popover stays open there and would reappear still open when the header narrows again (Daniel, at the build). SiteMenu holds a `usePopover` store and closes it once its own wrapper measures 0 × 0, through a `ResizeObserver`. Unmounting needs nothing, since removing an open popover from the document closes it.
  - The menu also closes when the route changes. The header lives in the root layout, which stays mounted across client-side navigation, so the open popover would otherwise stay over the next page (Daniel, 2026-12-09). SiteMenu passes `usePathname()` to `useCloseOnNavigation`, which closes the store when the path differs from the last render's.
  - Popover fills the panel across the viewport less the page gutter below 48rem (`popover/D4`). Its surface, border, radius and shadow are Popover's own.
- **Collapse:** an `@container` query on the inner wrapper switches between the wide and narrow content. The navigation, the CTA and the full lockup are `display: none` below the threshold. The menu and the mark lockup are `display: none` above it. The hidden copy is left out of the accessibility tree, so a screen reader only ever finds one primary nav.
  - The threshold is `54.5rem` of container, a viewport of about 59rem. The wide row needs a 53.63rem container, measured with the theme toggle in it (it was 46rem before the toggle). Navigation's compact gap (navigation D4) starts at a 58rem viewport, just below the collapse, so the header no longer uses it. A lower threshold would let the row wrap just above that point. Between a 48rem and a 59rem viewport the menu shows, but its panel opens anchored at `bottom-end` instead of filling (`popover/D4`). Daniel accepted that at the build (2026-12-07) rather than change Popover's D4. Classic scrollbars widen that band by their width.
- **Routes (`site.navigation`):** Work `/work`, Speaking `/speaking`, Writing `/writing` and About `/about`, from Figma's Navigation annotation. On Home none is current. Those pages don't exist yet, so these links 404 until they're built.
- **CTA (`site.cta`):** "Let's talk" → `/contact`, from Figma's annotation on the CTA. The href is `CONTACT_HREF` in `site.ts` (D15), which the footer's "Contact" uses too (contact D8).

### SiteFooter

The contentinfo: the brand mark, a quote, the footer links and the copyright.

- **Element:** `<footer className="page-grid">`, with block padding `--dy-space-layout-section-block` and a block-start border `var(--dy-border-width-default) solid var(--dy-color-border-subtle)`.
- **Content:** two wrappers in the content column, because an element can't answer its own container query: the outer one is `container-type: inline-size`, and the inner one is a `cluster` with `--cluster-justify: space-between` and gap `--dy-space-m`. When the wide row would wrap (a measured `74.5rem`), an `@container` query centers everything, as Figma's narrow footer does: the row and the brand and links clusters take `--cluster-justify: center`, and the text `text-align: center`. The inner wrapper holds:
  1. **The brand:** a `cluster` with gap `--dy-space-l`.
     - A `<span aria-hidden="true">` wrapping `Logo` (`lockup="mark"`, `size="m"`). It's decorative, since the copyright carries the name.
     - The quote: `Typography` (`size="s"`, `intent="subtle"`) from `site.footer.quote`. It's a `<p>` whose text keeps its quotation marks, straight as Figma types them (Daniel, 2026-12-08), since Typography has no `q` element. It wraps and never overflows. Figma's narrow frame overflows by 12px, and the code fixes that.
  2. **The end group:** a `cluster` with gap `--dy-space-l`, Figma's "Footer links", which holds the links, then the copyright, so the row's `space-between` puts the brand at the start and this group at the end (Daniel, 2026-12-08, from About's review). When centered, it takes `--cluster-justify: center` and the row's gap, `--dy-space-m`.
  3. **The links**, inside the end group: `<nav aria-label="Footer">` holding a `<ul role="list">` that's a `cluster`. The reset removes the markers only from a list with `role="list"`, which keeps the list semantics Safari drops from a list without markers, so the pattern doesn't set `list-style` itself.
     - The gap is `--dy-space-l`, or `var(--dy-space-xs) var(--dy-space-s)` when centered.
     - Each `<li>` holds an `Anchor` (`variant="ghost"`, `intent="subtle"`, `size="s"`, `as={Link}`). From `site.footer.links`:
       - "Media kit" `/media-kit`
       - "Contact" `/contact`
       - "Accessibility" `/accessibility`
       - "RSS" `/rss.xml`
       - "LinkedIn" `https://www.linkedin.com/in/danielyuschick`
       - "GitHub" `https://github.com/yuschick`
     - The last two go to other sites (D10).
     - **Amended by accessibility D6 and D7:** the `<nav>` and its list move into the `SiteFooterLinks` client island (D9), unchanged, which SiteFooter renders here. The link to the current page gets `aria-current="page"` from `isCurrentPage`, and every `<li>` has a transparent `var(--dy-border-width-strong)` block-end border that turns `var(--dy-color-border-primary)` on the current link's item (`Canvas` and `Highlight` in forced colors), as Navigation.Item's current bar.
  4. **The copyright**, inside the end group, after the links: `Typography` (`size="s"`, `intent="subtle"`), "© {year} Daniel Yuschick", where the year comes from the build date.

### Section

The band a content section sits in. It renders its own SectionHeader (D16).

- **Element:** `<section aria-labelledby={id} className="full-bleed">` inside `main` (D6).
- **Props:**
  - `id: string`: the `h2`'s id.
  - `title: string`, `description?: string` and `action?: SectionAction`, passed to SectionHeader.
  - `background?: 'default' | 'brand'`, default `default`.
  - `hasDivider?: boolean`, default `false` (PROP-05).
  - `children`.
- **Spacing:** one block padding for every Section (D13). The section's custom property `--section-space-padding-block` is `calc(var(--dy-space-layout-section-block) + var(--dy-space-2xl))`, and the section sets `padding-block: var(--section-space-padding-block)` at both ends (Daniel, 2026-12-08). That's 96px at 1440 and 80px at 390, as Figma's Section 497:2624 stacks the two tokens above and below.
- **Content:** one inner wrapper in the content column, a `stack` with `--stack-space: var(--dy-space-2xl)`, holding the SectionHeader and then `children`.
- **Brand:** `background="brand"` sets `background-color: var(--dy-color-surface-brand)` across the full bleed. Figma's decorative initials mark (the "Breakout background" layer) is larger than Logo's largest size (`l`), so it isn't in this spec. It belongs to the section-content spec, together with the Hero's, which uses the same mark.
- **Divider:** `hasDivider` adds a full-bleed block-start border (`var(--dy-border-width-default) solid var(--dy-color-border-subtle)`).

### SectionHeader

A section's title block: the `h2`, an accent rule, a description and an optional action. Only Section renders it (D16).

- **Props:**
  - `id: string`, `title: string` and `description?: string`, from Section.
  - `isInverse?: boolean`, default `false`: the inverse appearance for a brand fill (PROP-03, PROP-05).
  - `action?: SectionAction`, where `SectionAction` is `{ kind: 'link' | 'ask'; label: string; href: string }`.
- **Anatomy:** a root wrapper with `container-type: inline-size`, holding a flex row (`display: flex`, `flex-wrap: wrap`, gap `--dy-space-l`, `justify-content: space-between`, `align-items: end`), not a `switcher`, because the action must keep its own width. Below a raw `40rem` container width (`@container (width < 40rem)`), it becomes a column (`flex-direction: column`, `align-items: stretch`). The threshold is about where Figma's wide title and description stop fitting beside an action, and the build confirms it against the longest description. It holds:
  1. **The title block:** a `stack` with `--stack-space: var(--dy-space-s)` and `flex: 1 1 0`, so a long description never pushes the action onto a line of its own above `40rem`:
     - `Heading as="h2" size="m" intent="strong"` with the `id`.
     - **The accent rule:** an `aria-hidden` `<span>` with `inline-size: 4rem` and `border-block-start: var(--dy-border-width-strong) solid var(--dy-color-border-primary)`. It's a border, not a background, so it stays visible in forced colors.
     - **The description:** `Typography size="l"`, with `intent="subtle"`, or `"strong"` when `isInverse`.
  2. **The action:** a wrapper `<div data-kind="link|ask">` that's a `stack`, at the inline and block end of the row on wide:
     - **`link`:** an `Anchor` (`variant="ghost"`, `intent="strong"`, `size="m"`, `iconTrailing={ArrowRightIcon}`, `as={Link}`), at the full inline size in the column (D14).
     - **`ask`:** an `Anchor` (`variant="filled"`, `size="m"`, `as={Link}`), with `intent="brand"`, or `"strong"` when `isInverse`. In the column (below `40rem`), the column's `align-items: stretch` stretches the action's wrapper, and the wrapper's own `stack` stretches the action, an `inline-flex` Anchor, to the full inline size, as the action pass decided. The link does the same (D14; Daniel, 2026-12-08).
- The two asks have different sizes in Figma: "Invite me to speak" is `l` and "Commission an article" is `m`. The spec uses `m` for both, for consistency; Daniel can change it in review.

## Token gaps

Nothing here is invented. Where Figma has no token, the code leaves the effect out until one exists.

1. **Header translucency.** There's no opacity token, so the header's 80% is a raw `opacity`, as Drawer's backdrop is (`drawer/D11`).
2. **Backdrop blur amount.** There's no blur token, so the radius is `--dy-space-m`, as Drawer's is `--dy-space-xs` (`drawer/D11`).
3. **Accent rule length.** `4rem` is a raw length on `inline-size`, which the shared Stylelint config allows. It's a content-driven size, like D4's thresholds.
4. **Section block-start padding.** No one token equals it, so it's a `calc()` of two (see Section). A dedicated layout token would replace the `calc()`.
5. **z-index.** There's no layer token, so the header and the skip link use raw `1` and `2` (D11).

## Done when

- `pnpm dev` shows the shell on `localhost:3000`: the header, an empty `main` with placeholder Sections for Home's seven sections, and the footer. The placeholders (`content/home.ts`) carry Figma's titles, descriptions and actions, so every SectionHeader state shows. "All work" goes to `/work`; "See how I work" has no annotated href and goes to `/about` until the section-content spec settles it; the asks use the same contact href as the CTA. It works at 390 and 1440, with the header collapsing at its threshold.
- Keyboard:
  - Tab reaches the skip link first, and Enter moves focus into `main`.
  - The menu opens with Enter and closes with Escape, returning focus to its trigger (Popover's own behavior).
  - Nothing focused is hidden under the sticky header.
- axe reports no violations, the landmarks are as in D7, and the heading outline has no skipped levels.
- In forced colors the header's edge, the footer border, the dividers and the accent rule stay visible.
- The full gates pass (`pnpm turbo run lint check-types build test`, `pnpm format:check`), and a `pattern-reviewer` pass finds no violations of this spec or the standards.
