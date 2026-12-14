---
page: Page not found
route: /404
figmaNodes:
  desktop: 580:64092
  mobile: 580:64263
---

# Page not found

## Purpose

The page for an address the site doesn't have. It says so plainly, offers two ways out below a header that has the rest, and gives whoever landed there something nice to look at. It sits in the shell [`home-shell.md`](home-shell.md) defines, follows the content conventions of [`home-sections.md`](home-sections.md), and renders the shared PageMain and PageIntro of [`speaking.md`](speaking.md) and PageLayout of [`case-study.md`](case-study.md). Their decisions apply here unchanged unless this spec says otherwise.

Daniel chose this direction, as a still image, from several animated ones in Figma (2026-12-13), and edited its copy there.

## Sources

| What                  | Figma node |
| :-------------------- | :--------- |
| Page not found (1440) | 580:64092  |
| Page not found (390)  | 580:64263  |

The painting was generated with AI for this page. It came out at 1536 × 864, which looked soft on a wide screen, so it was upscaled with Real-ESRGAN. `assets/rhubarb-patch.jpg` is the result, 3840 × 2160.

## Decisions

- **D1 · One content module.** Every string comes from `content/not-found.ts`, one `notFound` object that `satisfies NotFoundContent`: a `PageIntroContent` with `body`, `homeAction`, `backLabel` and `pageTitle`.
- **D2 · The copy stands at the content column's start.** `PageLayout mainSize="fill"`, because the painting takes the rest of the row. PageIntro keeps the copy at the reading measure.
- **D3 · The painting is PageMain's backdrop.** PageMain takes an optional `backdrop`, which replaces the BrandMark: the frames show no mark, and two decorations would compete. A slot, not a flag (RX-08).
  - **Decoration:** it's `aria-hidden` with an empty `alt`, because the lede already says what it shows (A11Y-04). It's a still image, so it has no motion to opt out of. It drops out in forced colors, as the BrandMark does (CSS-08).
  - **Blending:** its blacks are darker than `--dy-color-surface-page`, so it's blended with `lighten` over that surface and has no visible edge. A gradient of the same surface fades it in below the header.
  - **Always dark (2026-12-14):** a night painting can't blend into a light page, and its title is about the dark. So the page passes PageMain `colorScheme="dark"`, which keeps `main`'s content dark while the header and footer follow the site's theme (home-shell D20).
  - **Placement (2026-12-14):** it shares the band's one grid cell when wide and takes a second row when narrow, answering to PageMain's `page-main` container. Nothing in it is absolutely positioned.
  - **Wide:** it fills the band behind the copy, down to the footer. Its inset keeps the leaves clear of the copy at every width, so text never sits on the painting (A11Y-08).
  - **Sharpness:** it spans the window, so `deviceSizes` gains 2560 and 3840 (home-sections D6). A 1x screen up to 3840px, or a 2x one up to 1920px, gets a pixel for each of its own.
  - **Narrow:** below 60rem of the band's width the leaves have no room beside the copy, so the painting becomes a 25rem row below it. 60rem comes from the content: the copy's measure plus enough painting to read as one.
- **D4 · Two ways out.** "Go home" is a link to `/`, the brand action. "Go back" is a button, because it acts on the tab's history and has no address (A11Y-03).
  - **Only when it works:** someone who opened the address in a new tab has nowhere to go back to, so they get no button. The Navigation API's `canGoBack` answers exactly; without it, `history.length > 1` is the closest guess.
  - **No shift, no dead control:** the server can't know, so its HTML holds the button with `visibility: hidden`, which keeps its space and hides it from the keyboard and assistive technology. Without JavaScript it stays hidden, and "Go home" still works.
  - **Narrow:** both span the column once PageLayout's frame is under 37.5rem, as its other actions do (writing D17).
- **D5 · One page for every miss.** `app/not-found.tsx` renders in the root layout, so it has the one site shell. It answers unmatched addresses and unknown articles, case studies and page numbers alike, with a 404 status and `noindex` from Next.
- **D6 · No Markdown twin.** The page has no address of its own, so it isn't in the registry or `/llms.txt`. An unknown `.md` address gets this page and its 404 status.

## Patterns

### PageMain (changed)

`backdrop?: ReactNode`, decoration in the BrandMark's place, and `colorScheme?: 'dark' | 'light'`, a theme for the content that doesn't follow the site's (D3). Every other page is unchanged.

### RhubarbPatch

No props. The painting, for PageMain's `backdrop` (D3). Its image is eager and high priority, as it's above the fold at 1440.

### BackButton

`label: string`. An outlined, strong Button with a leading ArrowLeftIcon (D4). Its logic is `useBackButton` (RX-09).

### NotFoundIntro

`notFound: NotFoundContent`. PageLayout, PageIntro, the body and the two actions, `--dy-space-s` apart.

## Content

- **Page title:** "Page not found".
- **Eyebrow:** "404 · Page not found".
- **Title:** "Rhubarb grows in the dark".
- **Lede:** "Pages don’t. There’s nothing here but a quiet patch and a butterfly."
- **Body:** "Stay as long as you like. Just don’t eat the leaves."
- **Actions:** "Go home" to `/`, and "Go back".

## Token gaps

1. The painting's placement, its fade and its narrow row's height are raw lengths and percentages. They come from the image, so no token fits.

## Accepted differences

- **The title's line breaks.** Heading balances its lines, so "the" starts the third line where Figma puts it at the end of the second.

## Done when

- `pnpm dev` shows the page at any unknown address, matching the frames at 1440 and 390.
- `/nope`, `/writing/nope`, `/work/case-studies/nope` and `/writing/page/99` answer with a 404 status, `noindex` and the title "Page not found · Daniel Yuschick".
- The painting never sits behind the copy, and nothing scrolls sideways, from 320 to 2560.
- "Go back" returns to the page before, works by keyboard, and isn't there in a new tab.
- axe reports no violations. The outline is one `h1` and no other heading.
- In forced colors the painting drops out and the copy and actions stay.
- The gates pass, with Vitest coverage for BackButton.
