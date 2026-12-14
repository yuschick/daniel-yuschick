# `@dy/tokens`

The DY Design System's design tokens, synced from Figma. Figma variables and effect styles are the single source of truth: tokens change in Figma, never here.

## How tokens get here

1. A token changes in the Figma file (`HiDiGLs2OsVWyqnCo7aEjF`).
2. Daniel runs `/sync-tokens` in Claude Code. The [skill](../../.claude/skills/sync-tokens/SKILL.md) lists the variable collections, plus the local effect styles as an `Effects` collection, through the Figma MCP, exports only those that changed since the last sync ([`scripts/sync-plan.js`](scripts/sync-plan.js)), converts them with [`scripts/figma-to-dtcg.js`](scripts/figma-to-dtcg.js), and opens a PR with a summary from [`scripts/diff-tokens.js`](scripts/diff-tokens.js).
3. The PR is reviewed and merged.

[`figma-sync.json`](figma-sync.json) (generated, do not edit) records each collection's fingerprint, a hash Figma computes over the whole collection, and the files it produced. A collection whose fingerprint matches is not exported again; its committed files are reused. Bump `FORMAT_VERSION` in `sync-plan.js` whenever the converter's output changes for the same input, so the next sync re-exports everything.

## `src/`: generated, do not edit

One [W3C DTCG](https://www.designtokens.org/tr/drafts/format/) file per Figma collection and mode, e.g. `color.dark.json` or `theme.rhubarb.json`. Values mirror Figma exactly: colors as sRGB color objects, dimensions in `px`, durations in `ms`, shadows as DTCG shadow objects, references as `{dy.…}` aliases, and Figma's variable ID and scopes (or an effect style's ID) under `$extensions["com.figma"]`.

| File                 | Layer                         | Ships to CSS |
| :------------------- | :---------------------------- | :----------- |
| `primitives.json`    | Raw values                    | No           |
| `theme.<theme>.json` | Theme roles (primary, …)      | No           |
| `color.<mode>.json`  | Color by purpose, dark        | Yes          |
| `light.json`         | The light value of each color | Merged       |
| `space.json`         | Space scale                   | Yes          |
| `shape.json`         | Border radius by shape        | Yes          |
| `typography.json`    | Type roles                    | Yes          |
| `foundation.json`    | Sizes, border widths, motion  | Yes          |
| `effects.json`       | Effect styles (elevation)     | Yes          |

Primitives and theme roles exist only to resolve references at build time; the browser only ever sees the top layer. Their variables carry no `$description`: those descriptions only document Figma, so they're left out of the export.

## Integrity

Figma's MCP returns exports to the agent rather than to disk, so each export is hashed inside Figma and re-hashed by the converter. Each exported collection must also match the fingerprint Figma listed for it, and every changed collection must be exported. Any mismatch stops the sync. The converter also fails on any variable type or effect it has no mapping for (only single-layer drop and inner shadows convert), on a shadow bound to a variable of the wrong type, on references outside the export and the reused files, and on duplicate token paths.

## Build: `dist/` (generated, gitignored)

`pnpm build` runs [Style Dictionary](https://styledictionary.com) once per theme, resolves every reference, and writes only the top layer:

| Output                   | Contains                                                                            |
| :----------------------- | :---------------------------------------------------------------------------------- |
| `css/dy.css`             | Everything below: what `@dy/css/global.css` imports (`@dy/tokens/css`)              |
| `css/tokens.css`         | Theme-neutral tokens in `@layer dy.tokens` on `:root`                               |
| `css/themes/<theme>.css` | Colors and shadows in `@layer dy.themes`; the default theme also applies to `:root` |
| `manifest.json`          | Every shipped token, and the measured ratio of every contrast pair                  |

The CSS fills the `dy.tokens` and `dy.themes` layers but doesn't declare their order: [`@dy/css`](../css/README.md) owns the cascade. Load the tokens through `@dy/css/global.css`, or after `@dy/css/reset.css`, so the order is set before any layer appears.

How Figma values become CSS ([`style-dictionary/config.js`](style-dictionary/config.js), [`style-dictionary/transforms.js`](style-dictionary/transforms.js)):

| Type        | CSS                                                                                                                                                          |
| :---------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name        | Path joined with `-`, matching Figma's code syntax: `--dy-color-surface-page`                                                                                |
| Color       | `oklch(L C H)` at 4/4/2 decimals; the build fails if a value wouldn't round-trip to the exact Figma hex                                                      |
| Dimension   | `rem` against a 16px base; border widths stay `px`; `0` is unitless                                                                                          |
| Line height | Unitless ratio (`1.5`), usable with any font size                                                                                                            |
| Font family | Quoted family plus `system-ui, sans-serif`, or `ui-monospace, monospace` for the monospace family                                                            |
| Duration    | `150ms`                                                                                                                                                      |
| Easing      | `cubic-bezier(…)`                                                                                                                                            |
| Shape       | `circle` → `50%` and `pill` → `9999px`, which Figma can't express                                                                                            |
| Shadow      | `box-shadow` value with lengths in `px`, like border widths: `0 8px 24px 0 oklch(0 0 0 / 0.6)`. Its colour is a color token, so it ships in the themes layer |

The manifest is what documentation reads (Storybook's Foundations pages, the `/spec` and `/build` checks). Each token has its `type`, CSS `value` and Figma `description`. Colors also carry `modes`, their value in each color mode, and `contrast` lists every pair from `contrast-pairs.json` with its ratio per mode, rounded down.

### Light and dark

Figma's free plan allows one mode per collection, so light mode is its own collection, `Portfolio Light`, whose `dy/light/color/…` variables mirror the dark `dy/color/…` paths. Light effect styles do the same under `dy/light/elevation/…`. The build ([`style-dictionary/modes.js`](style-dictionary/modes.js)) pairs the two and ships one value under the usual name:

```css
--dy-color-surface-page: light-dark(oklch(…), oklch(…));
```

Components never see a mode. `color-scheme` picks the value: `dark` pins dark, and `light dark` follows the device. It works on the root, on one section of a page, or inline.

Every build must target browsers with `light-dark()`: Chrome and Edge 123, Firefox 120, Safari and iOS Safari 17.5. An older target makes the CSS compiler replace it with variables that ignore an inline `color-scheme`. Next.js apps set the target in `browserslist`, and Storybook in `cssTarget` in its [`main.ts`](../storybook/.storybook/main.ts). Change them together.

Every themed token needs a light value, and only colors may differ between modes. The build fails otherwise.

Before writing anything, the build checks that no primitive or theme-role token appears in the CSS, that no `{dy.…}` reference is left unresolved, and that every pair in [`contrast-pairs.json`](contrast-pairs.json) meets its WCAG minimum in every theme and mode. Any failure stops the build. Until `/sync-tokens` has run, `src/` doesn't exist and the build skips with a message.

## Scripts

- `pnpm build`: generate `dist/`
- `pnpm test`: converter, diff, color, transforms, verification and an end-to-end build from a miniature Figma export
- `pnpm lint`

## Figma plugin

[`figma-plugin/`](figma-plugin/README.md) switches selected Figma layers between the dark and light variables, in place of the mode switch the free plan doesn't have.
