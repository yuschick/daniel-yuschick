---
page: Media kit
route: /media-kit
figmaNodes:
  desktop: 548:47640
  mobile: 548:47807
---

# Media kit

## Purpose

The Media kit page: the headshots, bios and logo mark an event organiser or editor needs for an event page, publication or promo post, plus Daniel's pronouns and profiles. Each item can be downloaded or copied as it is. It sits in the shell [`home-shell.md`](home-shell.md) defines, follows the content and Markdown conventions of [`home-sections.md`](home-sections.md), and renders the shared PageMain, PageIntro and PageAside of [`speaking.md`](speaking.md), with About's downloads ([`about.md`](about.md)) and Accessibility's current footer link ([`accessibility.md`](accessibility.md)). Their decisions (home-shell D1 to D17, home-sections D1 to D12, about D1 to D16, speaking D1 to D19, accessibility D1 to D10) apply here unchanged unless this spec says otherwise.

It adds the site's first client interaction beyond navigation: Copy buttons, which tell sighted users and screen reader users that the text was copied. The announcement goes through a new site-wide Announcer, two live regions in the root layout that any later feature can use (D9). Where this spec changes the shell, `home-shell.md` is amended to match.

These are app patterns in `apps/portfolio`, not `@dy/react` components (home-shell, Purpose). Announcer is built so that it can later move to `@dy/react` through `/spec` once a second consumer needs it (D9).

## Sources

| What                               | Figma node                                                                                                                                         |
| :--------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------- |
| Media kit, desktop (1440)          | 548:47640                                                                                                                                          |
| Media kit, mobile (390)            | 548:47807                                                                                                                                          |
| PageMain                           | 536:25890 (instance 548:47642 at 1440)                                                                                                             |
| PageAside (`width`)                | 542:47013 (`wide` 542:46987, `narrow` 542:47000)                                                                                                   |
| Card                               | 349:7852                                                                                                                                           |
| `copy` and `check` glyphs          | Icons > Glyphs; `CopyIcon` synced in #243                                                                                                          |
| Daniel's annotations on the frames | PageMain; the Copy alt text button's interaction note; "Derive the word and character count"; "Ensure these dimensions are correct"; each download |

As in the other page specs, Figma's `width=wide|narrow` variants document a layout at each container size and are never props (home-shell D4). SiteFooter's `current · Media kit` boolean shows the current link in a frame, which the code derives from the URL (accessibility D6). Every string below is Figma's, verbatim, except the values D4 and D5 derive from the files.

## Decisions

- **D1 · One content source, two renderings.** Everything the page shows comes from `apps/portfolio/content/media-kit.ts`, a typed module like `about.ts` (about D1), which the page and its Markdown twin (D13) both read. It exports one `mediaKit` object, `satisfies MediaKitContent`:

  ```ts
  export interface MediaKitContent extends PageIntroContent {
    bios: MediaKitSection & { items: BioItem[] };
    headshots: MediaKitSection & { items: HeadshotItem[] };
    logoMarks: MediaKitSection & { items: LogoMarkItem[] };
    profiles: MediaKitSection & { items: ProfileItem[] };
  }
  ```

  `MediaKitSection` is `{ description: string; id: string; title: string }`, the SectionHeader's fields (home-shell D16). The item types are in Patterns, each exported from its pattern's `*.types.ts` (home-sections D2). The page's `<title>` reads the registry's title, "Media kit" (D13), so the string has one source.

- **D2 · Layout: the main column beside the aside.** MediaKitIntro follows AboutIntro's model (about D9): a full-bleed band with `--dy-space-layout-section-block` block padding, a content-column frame with `container-type: inline-size`, and one layout child, a flex row with gap `--dy-space-2xl`, `justify-content: center` and `align-items: start`. The row holds the main column and a `PageAside size="s"` (Figma's 320px "PageAside · Pronouns and profiles"). Unlike About's measure-wide column, the main column takes the rest of the row (`flex: 1 1 0`, `min-inline-size: 0`), as Figma's 912px "Main" does. Below a `61rem` container, PageAside `s`'s own threshold (speaking D19), the layout becomes a column whose children take `flex: none` and span up to the reading measure, centred (`max-inline-size: var(--dy-size-prose-inline-max)`, `margin-inline: auto`), exactly as About's (about D9). There's one DOM order at every width: the intro, Headshots, Bios, Logo mark, then the aside, which the mobile frame draws last (A11Y-06). The aside isn't sticky: no annotation asks for it (speaking D10). **Amended by case-study D3 (2026-12-12):** this layout is now the shared `PageLayout`, with `asideSize="s"` and `mainSize="fill"` (case-study D13), and each section a `ContentSection`, with nothing changed on the page.
- **D3 · Headings and landmarks.** The page's one `h1` is "Could have been an email" (PageIntro), with the eyebrow "Media kit". The `h2`s are "Headshots", "Bios", "Logo mark" and "Pronouns and profiles". Each card's title is an `h3`: "Official headshot", "Background removed", "Short bio", "Regular bio", "For light backgrounds" and "For dark backgrounds" (A11Y-13). Each `h2` heads a `<section aria-labelledby>`, a region named by its heading, as Speaking's "What I talk about" is (speaking D7), and PageAside renders the aside's (speaking D19). The landmarks are otherwise the shell's (home-shell D7).
- **D4 · Downloads come from the files, with derived or checked facts.** Each downloadable file is imported once from `apps/portfolio/assets/`, as `home.ts` imports the headshot. Next's static import gives its URL and its pixel size, so the page never states a fact the file could contradict (Daniel's "Ensure these dimensions are correct" and "Calculate the correct file size" annotations):
  - **href:** the import's `src`. A hashed `/_next/static/media/` path has a file extension, so the Link adapter renders a plain `<a>` (home-shell D10).
  - **Saved name:** the link's `download` attribute is the file's name in `assets/`, such as `download="daniel-yuschick--official.jpg"`, so a saved file keeps a name that says what it is (about D13's naming), not the build hash. Anchor passes native attributes through (anchor D12).
  - **Dimensions:** a headshot's subtitle is `` `${image.width} × ${image.height} px` `` from the import, so the official headshot reads "1928 × 1929 px", the file's real size, where Figma drew 1928 × 1928 (Content to confirm C1).
  - **Size:** a JPG or PNG label names its size as About's do: "Download JPG (896 KB)" (896,382 bytes; Figma drew 880 KB). A content test (`content/media-kit.test.ts`) reads each file's byte length from `assets/` and checks that its label contains `formatFileSize({ bytes })` (about D13), so a replaced file fails the test until its label is updated. The same test checks that each item's `fileName` names a file in `assets/` and that the import's `src` comes from it, so the saved name can't drift from the file.
  - **The SVGs have no size:** each is under 1,000 bytes, which `formatFileSize` rejects by design (about D13). Their label is "Download SVG", with no size (Daniel, 2026-12-10).
- **D5 · The bios' counts are derived.** A bio's subtitle is `` `${words} words // ${characters} characters` ``, computed from the bio's text by `countText({ text })` in `utils/countText.ts` (TS-03), never typed (Daniel's annotation "Derive the word and character count dynamically and do not hardcode"). `words` is the number of runs of non-whitespace (`text.split(/\s+/)` with empty strings dropped). `characters` is the number of graphemes, what a reader sees as one character (`Intl.Segmenter` with `granularity: 'grapheme'`), spaces and punctuation included. The build changed this from code points, `[...text].length`, because spreading a string fails `@typescript-eslint/no-misused-spread` (GEN-01); graphemes also count a joined emoji once, which code points don't, and the plain-text bios count the same either way. Those are the rules Figma's figures follow: they give 44 words and 283 characters for the short bio, and 74 and 497 for the regular one. A sibling test pins those two bios, an empty string (0 and 0), leading and trailing whitespace, and an emoji counting as one character (FS-05).
- **D6 · Copy buttons are Button.** Each Copy button is `@dy/react`'s `Button variant="outlined" intent="strong" size="s"` with `iconLeading={CopyIcon}`, the outlined strong small button Figma draws (border `border/strong`, body/s semi-bold, 36px). Nothing in `@dy/react` changes. CopyButton is the app's client pattern around it (Patterns), and it copies with `navigator.clipboard.writeText`.
- **D7 · Copied: visual feedback without a change in size.** Daniel's interaction note: on a successful copy, the leading icon becomes a check and the label becomes "Copied" for five seconds, then both revert. The change is soft, and the button never grows or shrinks.
  - **Constant size:** the label slot holds both labels in one grid cell (`display: grid`, each child at `grid-area: 1 / 1`), so the slot is as wide as the wider label in either state. The label not shown has `opacity: 0` and `aria-hidden="true"`, so it still sizes the slot but isn't read (D8). `CopyIcon` and `CheckIcon` are the same Icon size (button D38), so swapping them changes nothing either.
  - **Softness:** the labels cross-fade, with `transition: opacity var(--dy-motion-duration-base) var(--dy-motion-easing-standard)`, only inside `@media (prefers-reduced-motion: no-preference)`. Otherwise the swap is instant (CSS-03, A11Y-*'s motion rule). The icon swaps instantly: Button renders one icon.
  - **Timing:** each successful copy restarts the five seconds. Unmounting clears the timer. The state lives in `data-copied="true"` on the label slot, which CSS reads (CSS-06). The slot centres the narrower label (`justify-items: center`), so "Copied" sits in the middle of the space the action label sizes (Daniel, 2026-12-10).
  - **The countdown sweep:** the note's other idea, an overlay that sweeps across the button over the five seconds, is part of the design: built to try in use, then kept (Daniel, 2026-12-10). CopyButton wraps its Button in a `span` (`display: inline-grid`, `isolation: isolate`, `position: relative`) that also holds an `aria-hidden` sweep behind it: `--dy-color-surface-action-subtle-active`, the Button's own pressed surface, so the label keeps a contrast pair the tokens already verify, with `--dy-border-radius-rounded`. `useCopyButton` animates its `clip-path` from `inset(0 0 0 0)` to `inset(0 100% 0 0)` with `element.animate`, linear, for `COPIED_FOR`, so the sweep empties toward the inline start in step with the timer: no motion token comes near five seconds, and Stylelint rejects a raw duration. Each copy cancels and restarts it, and unmounting cancels it. CSS shows the sweep only while copied and only under `prefers-reduced-motion: no-preference` (CSS-03); otherwise the button is as above. Button's hover and pressed surfaces are opaque, so while the sweep shows, the wrapper sets Button's `--button-color-surface-hover` and `--button-color-surface-active` to `transparent`. That reaches into Button's own custom properties, a known coupling: if Button's tokens change, the sweep can be hidden under a hover again. A Button-level way to do it would need its own `/spec`.
- **D8 · The accessible name follows the visible label.** The name always contains the visible text, in both states (2.5.3, A11Y-04, which wins over D7's wish for a stable button, A11Y-01): idle, it's the action ("Copy short bio"); copied, it's "Copied", so a voice-control user saying either word reaches the button. The label not shown is `aria-hidden` (D7). Focus-time name changes aren't announced reliably, so the result is also announced through the polite region (D9, D10). "Copy alt text" repeats on the page for two different images, so those two take `aria-label={linkName({ label, context })}` in each state: "Copy alt text: Official headshot", then "Copied: Official headshot alt text", and likewise for "Background removed" (home-sections D5's rule for repeated text, applied to a button; each name starts with its visible label). The copied name says what was copied, the alt text, not the image, because "Copied: Official headshot" sounds like the image was copied (Daniel, 2026-12-10, from a VoiceOver check); the idle name's label already says "alt text". "Copy short bio" and "Copy regular bio" are unique, so their visible label is their name.
- **D9 · Announcer: two live regions for the whole site.** Daniel's requirement: status messages go through exactly two site-wide live regions, one polite and one assertive. They're in the DOM from the first server render, so assistive technology is already watching them before anything is announced, and the regions don't multiply per button (Daniel, 2026-12-10). A new `"use client"` pattern, Announcer, provides them:
  - **Placement:** the root layout wraps `<body>`'s content in `<Announcer>`, which renders the two regions first and then `children`, so the shell (SkipLink, SiteHeader, `main`, SiteFooter) stays server-rendered inside it. The regions are `<div aria-live="polite" aria-atomic="true">` and `<div aria-live="assertive" aria-atomic="true">`, empty at first, and visually hidden with the pattern's own class (`VisuallyHidden` isn't exported from `@dy/react`, speaking D5): `clip-path: inset(50%)`, `block-size: 1px`, `inline-size: 1px`, `overflow: clip`, `position: absolute`, `white-space: nowrap`. They're not `display: none` or `visibility: hidden`, which would remove them from the accessibility tree.
  - **The hook:** `useAnnouncer(): UseAnnouncerReturn` (TS-05) returns `{ announce }`. `announce({ message, politeness, clearAfterMs })` (TS-03) takes `politeness: 'polite' | 'assertive'`, ARIA's own `aria-live` values, defaulting to `'polite'`, and `clearAfterMs`, defaulting to `5000`, where `0` keeps the message. The build renamed it from `clearAfter`, because PROP-07 names a duration in milliseconds `[base]Ms` (round 1 review). A message replaces the region's current text and restarts that region's clear timer. To announce the same text twice, as a second copy does, the region is emptied first and the message set in the next animation frame. The regions' nodes are held in refs, so `announce` is stable (`useCallback`).
  - **Outside the provider:** `useAnnouncer` throws an `Error` naming Announcer, because a silent no-op would hide a missing announcement.
  - **Tests:** in jsdom with Testing Library, each hook with its own sibling test (FS-05), as SiteMenu's `useCloseWhenHidden.test.ts` does. `useAnnouncerRegions.test.ts` checks that `announce` writes to the right region, that a second identical message is re-set, that `clearAfterMs` empties the region (with fake timers) and `0` keeps it, and that unmounting cancels a pending message. `useAnnouncer.test.tsx` checks that the hook returns the provider's announcer and throws outside it. `Announcer.test.tsx` checks that both regions render empty and atomic with their `aria-live` values, before the children, and that `useAnnouncer` writes to them.
  - **Later:** the API is the one a `@dy/react` version would have. Moving it there needs its own `/spec` once a second consumer exists.
- **D10 · What a copy announces.** On success, CopyButton calls `announce({ message: 'Copied' })`, polite, cleared after five seconds, which matches D7's visual state. If `writeText` rejects or `navigator.clipboard` is missing, as in an insecure context, the button doesn't change and CopyButton calls `announce({ message: "Couldn't copy. Select the text to copy it instead." })`, still polite: the copied text is always visible beside the button. These interface strings live in CopyButton (home-shell D15).
- **D11 · Previews.** Each card's preview is the file it offers.
  - **Headshots:** a `next/image` `<img>` of the import in `Card.Media` (card D8), `object-fit: cover`. Its `alt` is empty: the card's title and the suggested alt text beside it already describe the image, so an `alt` would make a screen reader read the same description twice (W3C's alt decision tree, "described in adjacent text"; A11Y-04). `sizes` is `(width >= 61rem) 30rem, 100vw`, so the browser doesn't fetch the full 1928px file for a card that's at most about 450px wide.
  - **Logo marks:** an `<img alt="">` of the SVG in `Card.Media` with `objectFit="contain"`, for the same reason. The pattern's class on the `<img>` paints the tile Figma draws behind the mark: `background-color: var(--dy-color-surface-inverse)` for light backgrounds and `var(--dy-color-surface-page)` for dark. It's padded `var(--dy-space-2xl)` on every side, the largest space token, since Stylelint allows only space tokens on padding. So the mark previews about 144px tall where Figma draws 56px (Daniel, 2026-12-10; Accepted differences). The tile sets `forced-color-adjust: none`, so in forced colours it still shows the colours the file is for, as LogoWall's logos keep theirs (home-sections, LogoWall).
- **D12 · Pronouns and profiles is a description list.** In PageAside, the details are a `<dl>`, rendered by the shared `Profiles` pattern (`items: ProfileItem[]`), which About uses too (amended by about D17, Daniel, 2026-12-12), with its content in `content/profiles.ts` (`profiles`, `satisfies ProfilesContent`, where `ProfilesContent` is `{ id: string; title: string; description: string; items: ProfileItem[] }`), so the two pages can't drift: each row is a `<div>` holding a `Typography as="dt" size="m" weight="strong" intent="subtle"` and a `Typography as="dd" size="m"` (Figma's body/m-strong `text/subtle` and body/m `text/default`). "He / Him" is plain text. LinkedIn and GitHub are `Anchor variant="inline" intent="strong"` with `linkIcon`'s up-right arrow, since they go to other sites (home-sections D5). Each `href` is the one in `site.footer.links`, which the content test checks, so the two places can't drift, and the visible text is Figma's, the URL without its protocol or `www.`. **Amended by case-study D6 (Daniel, 2026-12-12):** Profiles renders through `DescriptionList`, which gives the terms display/2xs and 24px between rows, in place of body/m-strong and 16px.
- **D13 · The Markdown twin.** `/media-kit.md`, from one new registry entry in `markdown/pages.ts`: `'media-kit': { path: '/media-kit', render: renderMediaKit, title: 'Media kit' }` (home-sections D9).
  - **Shape:** `# Could have been an email`, then the eyebrow and the lede as paragraphs. Each section follows as `## {title}` with its description, and each card as `### {title}` with its subtitle as a paragraph. A headshot adds its download link, then "Suggested alt text: {alt}" as a paragraph, in the page's order. A bio adds its text as a paragraph. Every download is a link with its visible label and an absolute `href`. Then `## Pronouns and profiles`, its description, and a list of "{term}: {value}" items, each profile value as a link, from the `profileList` helper About's twin shares (about D17). Copy buttons, previews, decoration and icons have no Markdown.
  - **Test:** `markdown/media-kit.test.ts` checks that the title, the eyebrow, the lede, every section's title and description, every card title and subtitle, both alt texts, both bios, every download's label and absolute `href`, and every profile row appear in the output (home-sections D9).
  - **Discovery:** the page's `metadata` sets `title` from the registry and `alternates.types['text/markdown']` to `'/media-kit.md'`. `/llms.txt` lists it from the registry.
- **D14 · The new files ship with the build.** Two files join `apps/portfolio/assets/`, exported from Figma (Daniel, 2026-12-10) and committed with the build, as about D16's headshots were:
  - `daniel-yuschick--official--transparent.png`, the background-removed headshot: the original PNG fill of node 548:48670, 1928 × 1929 px, 2,100,472 bytes ("Download PNG (2.1 MB)").
  - `daniel-yuschick--logo--mark--on-dark.svg`, the inverted mark of node 553:9182: its four paths in `#F7F6FD` (Figma's `text/strong` value), with a `viewBox` of `0 0 119 194` and no background, size or Figma-only attributes.

  The existing `daniel-yuschick--logo--mark.svg` has no fill, so it draws in black, and it serves light backgrounds as it is. The build doesn't create or edit an asset.

- **D15 · Server only, apart from the islands.** MediaKitIntro, the cards and the page are Server Components (home-sections D10). The client code this spec adds is Announcer (D9) and CopyButton.
- **D16 · Card's fixed media ratio.** Card.Media is always 16:9, with no prop (card D10), so the headshot previews are 240px tall in a 426px card where Figma draws 270px, and the logo tiles are 240px where Figma draws 200px. The card fills its row either way. Merging this spec accepts that difference, as about D4 did for its arrows, so the build doesn't raise it as a visual difference.
- **D17 · The logo cards' empty Content.** Card requires `Card.Content` (card D1, D3), and Figma hides the logo cards' Content slot. So each logo card renders `<Card.Content>{null}</Card.Content>`, an empty `1fr` row, which adds one `--dy-space-m` gap (16px) between the title and the download, beyond what Figma draws. The two logo cards are equal either way, so their actions line up. Merging this spec accepts that difference (D16's model).
- **D18 · The amber labels are Typography's `highlight`.** "Suggested alt text" and the bios' counts are Figma's `text/attention`. Typography has no `attention` intent, and `intent="highlight"` is `--dy-color-text-highlight`, the same value, so the build uses it. That's the substitution home-sections made for ServiceItem's bar, a token with Figma's exact value (home-sections, ServiceItem; Daniel, 2026-12-08). Each label's words carry its meaning, so colour isn't the only cue (typography D5, A11Y-08).

## Patterns

Each pattern follows home-shell D1 to D3: a folder in `apps/portfolio/patterns/`, a module CSS file in `@layer dy.react`, layout through the global compositions joined with `cx`, and its Props list as its whole API. Where this spec gives no gap, the build uses Figma's.

### Announcer

The site's two live regions and `useAnnouncer` (D9). A `"use client"` pattern. Props: `children`. Its folder also holds `useAnnouncer.ts`, with `AnnounceOptions` (`{ clearAfterMs?: number; message: string; politeness?: 'assertive' | 'polite' }`) and `UseAnnouncerReturn` (`{ announce: (options: AnnounceOptions) => void }`) in `Announcer.types.ts`. The folder's `index.ts` exports both, and `patterns/index.ts` exports the folder (home-shell D2).

### CopyButton

A Button that copies a string (D6 to D10). A `"use client"` pattern.

- **Props:** `context?: string`, which names what's copied when the label repeats on the page and gives `aria-label={linkName({ label: shownLabel, context })}`, where `shownLabel` is the label or "Copied" (D8); `copiedContext?: string`, the context while copied, defaulting to `context`, for when "Copied" alone would lose what was copied (D8), which the type allows only with a `context`, as a union whose other member sets both to `never` (TS-08; round 1 review); `label: string`, the visible action ("Copy alt text"); and `text: string`, what's copied.
- **Logic:** the clipboard call, the timer, the copied state, the names and the labels' `aria-hidden` and `data-copied` live in a sibling `useCopyButton.ts`, returning `UseCopyButtonReturn` (`{ actionLabelProps, buttonProps, copiedLabelProps, isCopied, labelsProps, sweepRef }`, the last for D7's sweep), with its test (RX-09, TS-05, FS-05; round 1 review). Announcer's context value is typed `UseAnnouncerReturn`.
- **Element:** `Button variant="outlined" intent="strong" size="s" type="button"`, with `iconLeading` set to `CheckIcon` while copied and `CopyIcon` otherwise, and the label slot of D7 as its children: a pattern-owned `<span>` holding the action label and the `aria-hidden` "Copied".

### MediaKitIntro

The page's content band (D2). Props: `mediaKit: MediaKitContent`.

- **Element:** `<div className="full-bleed">` in PageMain, with block padding `--dy-space-layout-section-block` at both ends ("Media kit band"). PageMain owns the brand mark (speaking D8).
- **Main column:** a `stack` with `--stack-space: var(--dy-space-2xl)` (Figma's 48px) of the intro, then the three sections. The intro is `PageIntro` in a wrapper capped at `max-inline-size: var(--dy-size-prose-inline-max)`, so the `h1` and the lede keep Figma's 600px measure in the wider column.
- **Sections:** each is a `<section aria-labelledby={id}>` that's a `stack` with `--stack-space: var(--dy-space-l)` of a `SectionHeader` (its `id`, `title` and `description`, no action) and its cards in a `<ul role="list">` (Figma's "Headshots (ul)"; card D16's lists of cards). The list is a `switcher` with `--switcher-space: var(--dy-space-l)` and `--switcher-threshold: 38rem`, the main column's narrowest width in the row (61rem − 3rem gap − 20rem aside; Token gaps 3). So the cards are two across whenever the aside is beside the main column, and one per row whenever the layout stacks, where the column is at most the 37.5rem measure, as the frames show. One `<li>` per card. The cards stretch to the row's height (card D4), so their actions line up.
- **Aside:** `PageAside size="s"` with `profiles`' `id`, `title` and `description`, holding `Profiles`, the `<dl>` of D12. It's a `stack` with `--stack-space: var(--dy-space-l)` (24px between rows, case-study D6), and each row a `stack` with `--stack-space: var(--dy-space-2xs)`.

### HeadshotCard

- **Props:** `item: HeadshotItem`, where `HeadshotItem` is `{ alt: string; fileName: string; image: StaticImageData; label: string; subtitle: string; title: string }`. `label` is the download's finished text, such as "Download JPG (896 KB)", and `subtitle` the dimensions, computed from the import in `media-kit.ts`, or the format where Figma names it ("Transparent PNG"). Both are content, as About's Materials labels are (about D13), so the page and its twin read one string, and the content test checks each against its file (D4). The strings "Suggested alt text" and "Copy alt text" are the pattern's (`HEADSHOT_LABELS` in `labels.ts`), which the twin reuses (home-shell D15).
- **Card:** a `Card` with `Card.Media` (D11), then:
  - **`Card.Title`:** a `stack` with `--stack-space: var(--dy-space-2xs)` of a `Heading as="h3" size="xs"` and a `Typography size="s" intent="subtle"` subtitle.
  - **`Card.Content`:** a `stack` with `--stack-space: var(--dy-space-2xs)` of "Suggested alt text" (`Typography size="s" weight="strong" intent="highlight"`, D18) and the alt text (`Typography size="m"`).
  - **`Card.Content`'s download:** the card's primary action leads the content, above the alt text, so the alt text sits beside its Copy button (Daniel, 2026-12-11): Content is a `stack` (`--stack-space: var(--dy-space-m)`) of an `Anchor variant="filled" intent="brand" size="m" iconLeading={DownloadIcon} as={Link}`, with `download={item.fileName}` and `item.label`, then the alt text's stack. It stands out as the other cards' brand actions do (it was an inline `strong` link, as Materials'). Like the actions, the stack is `align-items: start`, so the download keeps its own width beside the aside, and `stretch` below MediaKitIntro's `61rem` container (D2).
- **`Card.Actions`:** a `stack` with `--stack-space: var(--dy-space-m)` and the pattern's `align-items: start`. Below MediaKitIntro's `61rem` container, where the layout stacks (D2), it's `align-items: stretch`, so the Copy button fills the card with its label centred, as the narrow frame draws it (Daniel, 2026-12-10). It holds a `CopyButton` with `label="Copy alt text"`, `context={item.title}`, `copiedContext` of the title and "alt text" (`HEADSHOT_LABELS.altText`), and `text={item.alt}`.

### BioCard

- **Props:** `item: BioItem`, `{ copyLabel: string; text: string; title: string }`.
- **Card:** no Media.
  - **`Card.Title`:** the `h3` and the counts, as HeadshotCard's title, with the subtitle from `countText` (D5) in `intent="highlight"` (D18).
  - **`Card.Content`:** the bio, `Typography size="m"`.
  - **`Card.Actions`:** a `stack` holding `CopyButton` with `label={item.copyLabel}` and `text={item.text}`, and no `context`, since the labels are unique (D8). It sizes the button as HeadshotCard's actions do: its own width beside the aside, full width once the layout stacks (Daniel, 2026-12-10).

### LogoMarkCard

- **Props:** `item: LogoMarkItem`, `{ background: 'dark' | 'light'; fileName: string; image: StaticImageData; label: string; title: string }`, where `label` is "Download SVG" (D4).
- **Card:** `Card.Media` with the tile of D11, chosen by `background` and set through `data-background` (CSS-06). Then `Card.Title` with the `h3` alone, the empty `Card.Content` (D17), and `Card.Actions` with the download (HeadshotCard's filled brand Anchor), labelled "Download SVG" (D4) and named `linkName({ label: 'Download SVG', context: item.title })`, "Download SVG: For light backgrounds", since the label repeats (home-sections D5).

### SiteFooter and the root layout (changed)

The root layout wraps `<body>`'s children in `<Announcer>` (D9). The build amends `home-shell.md` D6 to match: "`<body>`'s content sits inside Announcer, which renders the site's two live regions first (media-kit D9)." On `/media-kit`, SiteFooterLinks marks Media kit current with no change of its own (accessibility D6).

### The page

`app/media-kit/page.tsx` renders `<PageMain><MediaKitIntro mediaKit={mediaKit} /></PageMain>` in the root layout's `main` (speaking D8), and exports `metadata` (D13). No primary nav item is current: Media kit is reached from the footer and About's Materials.

## Content

`content/media-kit.ts` holds this copy exactly as typed in Figma, apostrophes included. Values in `{braces}` are derived (D4, D5).

- **Eyebrow:** "Media kit".
- **Title:** "Could have been an email". Figma's frames now type it "Could Have Been an Email"; the source keeps the site's sentence case for `h1`s, since Heading uppercases it (A11Y-15), and the words are Daniel's (Daniel, 2026-12-10).
- **Lede:** "Photos, bios and logos for your event page, publication or promo post. They're free to use as they are."
- **Headshots** (`id: 'headshots'`): "Headshots", "Square, high-resolution photos for event pages and promo graphics."
  1. "Official headshot", `daniel-yuschick--official.jpg`, subtitle `{width} × {height} px`. Alt: "Daniel Yuschick smiling softly at the camera, in a black cap and hoodie, in front of dark floral wallpaper." "Download JPG ({size})".
  2. "Background removed", `daniel-yuschick--official--transparent.png`, subtitle "Transparent PNG". Alt: "Daniel Yuschick smiling softly at the camera, in a black cap and hoodie." "Download PNG ({size})".
- **Bios** (`id: 'bios'`): "Bios", "Written in the third person. Use either one as it is."
  1. "Short bio", "Copy short bio": "Daniel Yuschick is a Design Systems Architect who thrives at the intersection of design and development, specializing in turning design intent into accessible, AI-ready design systems that teams actually want to use. Also a fiction author, he brings a storyteller's lens to his work."
  2. "Regular bio", "Copy regular bio": "Daniel Yuschick thrives at the intersection of design and development, specializing in turning design intent into accessible, AI-ready design systems that teams actually want to use. As a Design Systems Architect, he is dedicated to bridging the gaps between design, code, and people, while mentoring through Helsinki-based non-profits Codebar and Hive Helsinki. Also a fiction author, Daniel brings a storyteller's lens to his work, balanced with a love for great chocolate and beautiful tattoos."
- **Logo mark** (`id: 'logo-mark'`): "Logo mark", "SVG files that scale to any size, in two colours."
  1. "For light backgrounds", `daniel-yuschick--logo--mark.svg`, `background: 'light'`.
  2. "For dark backgrounds", `daniel-yuschick--logo--mark--on-dark.svg`, `background: 'dark'`.
- **Pronouns and profiles** (`id: 'pronouns-and-profiles'`): "Pronouns and profiles", "How to refer to me, and where to find me." (generalized to read on About too, about D17; Daniel, 2026-12-12)
  - Pronouns: "He / Him".
  - LinkedIn: "linkedin.com/in/danielyuschick" → `https://www.linkedin.com/in/danielyuschick`.
  - GitHub: "github.com/yuschick" → `https://github.com/yuschick`.

## Content to confirm

`media-kit.ts` holds every value below in one place. The build uses the stand-in shown, and Daniel can correct any of them in the spec PR's review.

| #   | What                                                                                                                                                                                            | Stand-in                                                     |
| :-- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------- |
| C1  | The official headshot is 1928 × 1929 px and 896,382 bytes. Figma says 1928 × 1928 and 880 KB, and Headshots' description says "Square".                                                         | The file's values, derived (D4); the description as in Figma |
| C2  | The two files of D14 are exported from Figma. Their names are this spec's, following the existing `daniel-yuschick--…` files.                                                                   | As D14                                                       |
| C3  | Both bios are drafts cut from the canonical speaker bio (`brain/self/identity.md`), with the title updated to Design Systems Architect. "Codebar" is capitalised, as in About's bio (about C5). | As in Figma                                                  |
| C4  | Both alt texts describe the photos as Figma has them. The background-removed one drops the wallpaper.                                                                                           | As in Figma                                                  |
| C5  | The page is reached from the footer and About's Materials only. It isn't in the primary nav.                                                                                                    | As `site.ts` has it                                          |

## Token gaps

1. **The logo tile's padding.** No space token gives Figma's 56px mark in Card.Media's 16:9 tile, which would need about 92px of padding. The tile uses `--dy-space-2xl` (D11, Accepted differences). A larger space token would close the gap.
2. **The headshot `sizes` hint.** `30rem` (D11) is a hint for the browser's choice of image, not a rendered length.
3. **The card switcher's threshold.** `38rem` (MediaKitIntro), derived from PageAside `s`'s `61rem` and `20rem` (speaking D19) and the layout's `2xl` gap, as a raw content-driven length (home-shell D4).

The aside's 320px is PageAside `s`'s existing gap (about Token gaps 1), and the accent rules are SectionHeader's and PageIntro's.

## Accepted differences

- **The logo mark's preview size.** The tile's padding is `--dy-space-2xl`, so the mark is about 144px tall where Figma draws 56px. Stylelint allows only space tokens on padding, and no token is large enough (D11, Token gaps 1). Accepted (Daniel, 2026-12-10).
- **The aside's heading size.** At 1440, "Pronouns and profiles" renders at the main sections' `h2` size and wraps as "Pronouns / and profiles", where Figma draws it smaller. It comes from the shared PageAside and SectionHeader, which About, Speaking and Media kit all use, one component across the app. Accepted for now on that condition; a fix belongs in PageAside, once for every page (Daniel, 2026-12-10).
- **The footer at 390.** SiteFooter stacks the mark above the quote, where the narrow frame puts them side by side. SiteFooter is the shared shell, outside this build's scope, so a fix belongs there, once for every page (home-shell, single site shell).

## Done when

- `pnpm dev` shows Media kit on `localhost:3000/media-kit` at 390 and 1440, matching the frames within the content's natural reflow and D16 and D17's accepted differences. At 1440, the main column has the cards two across, with Pronouns and profiles beside it. At 390, everything is in one column, one card per row, and the aside is last.
- The footer's Media kit link has `aria-current="page"` and its bar. No primary nav item has `aria-current`.
- Each download saves the file under its `assets/` name. The official headshot's subtitle reads its real pixel size, and each JPG or PNG label reads its real file size.
- Each Copy button copies its exact text. For five seconds it shows the check and "Copied" without changing size, then reverts. With reduced motion it swaps without a transition. Its accessible name contains its visible label in both states, and the polite region announces "Copied" once per copy, including a second copy of the same text. A failed copy announces D10's message and leaves the button as it is.
- Both live regions are in the server HTML of every page, empty, before hydration.
- `curl localhost:3000/media-kit.md` returns `text/markdown` with D13's shape, its links absolute. `/llms.txt` lists `/media-kit.md`. The page's head has the `text/markdown` alternate and the title "Media kit · Daniel Yuschick".
- Keyboard: every download, Copy button and profile link is reachable in DOM order at both widths, and Enter and Space activate a Copy button.
- axe reports no violations. The outline is one `h1`, four `h2`s and six `h3`s. Each section, and the aside, is a region named by its `h2`. Each card list announces two items.
- In forced colours, the accent rules, the cards' borders and the aside's rule stay visible, the logo tiles keep their colours, and the BrandMark drops out.
- The gates pass (`pnpm turbo run lint check-types build test`, `pnpm format:check`), with Vitest coverage for `countText`, Announcer and `useAnnouncer`, CopyButton (success, failure, the timer and its name in both states), the downloads content test and the Media kit renderer, and a `pattern-reviewer` pass finds no violations of this spec or the standards.

## Open questions

None.
