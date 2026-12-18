# `@dy/storybook`

The design system's docs site, deployed from `apps/docs`: one Storybook instance that documents every package. It owns no component stories: it reads them from each package's source. It runs on Storybook 11, which reads props with react-component-meta. That needs TypeScript's compiler API, which TypeScript 7 doesn't have, so this package installs TypeScript 6 as `typescript` for Storybook and keeps `tsc` on TypeScript 7 through `@typescript/native`. It does own the Foundations pages, which document the system across packages.

| Script  | Runs                                                 |
| :------ | :--------------------------------------------------- |
| `dev`   | Storybook on http://localhost:6006                   |
| `build` | A static build in `storybook-static/`                |
| `test`  | Every story as a Vitest browser test, checked by axe |
| `lint`  | ESLint and Stylelint on the config and Foundations   |

## How stories are found

`.storybook/main.ts` globs `*.stories.tsx` and `*.mdx` from `packages/react/src`, and `*.mdx` from this package's `src/`. Add a glob there when another package gets stories.

Stories are read from source, not from a package's `dist`, so two things have to work the way they do in that package:

- **Path aliases.** Vite's `resolve.tsconfigPaths` resolves each file through its nearest `tsconfig.json`, so `@package-*` imports in `packages/react` use that package's `paths`. Storybook never lists the aliases itself.
- **CSS Modules.** Vite handles `*.module.css` natively, and `@layer` blocks pass through unchanged.

`preview.ts` loads the token CSS (through `@dy/css/global.css`), so `dev`, `build` and `test` depend on `^build` (see `turbo.json`).

## The preview

Stories are written in CSF 4 against `preview` from [`@dy/storybook-config`](../../packages/storybook-config/README.md), which holds the addons and the parameters every story gets. It lives in its own package so `@dy/react`'s stories can import it without the library depending on this app.

`.storybook/preview.ts` builds the config folder's preview from that one's input, adding two things only this app can:

- **The global CSS**, as every app that uses `@dy/react` does, then `preview.css`, the canvas the stories sit on.
- **The project's tags.** Storybook builds the sidebar by parsing this file rather than running it, and reads only tags written here as a literal, so `autodocs` is declared here.

## Global CSS and fonts

The fonts come from `@dy/fonts`. Inclusive Sans reaches Storybook's two apps in two ways:

- **Stories and docs pages** (the preview iframe): `preview.ts` imports `@dy/css/global.css`, which imports both families' CSS, Atkinson Hyperlegible Mono included, and Vite bundles the font files.
- **Storybook's own UI** (the manager): it's a prebuilt app that can't import CSS, so `main.ts` serves the package's `assets/` folder at `/dy-fonts` through `staticDirs`, and `managerHead` links its CSS and preloads the roman font.

`preview.ts` loads everything through one import, `@dy/css/global.css`: the reset, the fonts and the token CSS. The reset applies `--dy-font-family-body` to `body`. Without it, the font is declared but nothing uses it. The reset sits in `@layer dy.reset`, so Storybook's own unlayered docs styles still beat it. `preview.css` is unlayered for now, and can move into `@layer dy.base` once there are base styles to share with the apps.

`@dy/storybook-config/theme` sets Storybook's `fontBase` from `--dy-font-family-body` in the token manifest, and is used by the manager (`manager.ts`) and by the docs pages (`parameters.docs.theme`). Storybook's theme can't read CSS custom properties, so the manifest keeps the font stack from being typed out twice.

## Documentation

`main.ts` sets the sidebar order (`storySorts`, which Storybook 11 moved out of the preview), and `preview.ts` turns on autodocs for every story file, so each component gets a Documentation page. Its props table is grouped and filled in by `createArgType` and `createAdditionalTableGroups` (FS-07).

## Foundations

`src/foundations/` holds pages about the system as a whole, starting with **Foundations/Design Tokens** (`DesignTokens.mdx`). Its doc blocks in `src/foundations/blocks/` read everything from `@dy/tokens/manifest.json`, so the page can't drift from what the token build ships and verifies:

- Swatches, bars and specimens use the live custom properties, not copied values.
- Colors and contrast ratios render one column per entry in the manifest's `modes`. Each swatch sets `color-scheme` to its mode, so `light-dark()` tokens render each mode's value side by side.
- Contrast ratios are the build's own measurements, never recomputed here.
- A token outside every documented prefix (`DOCUMENTED_PREFIXES` in `blocks/manifest.ts`) is listed at the top of the page, so a token synced from a new Figma collection can't go unseen.

The blocks are Storybook's own UI rather than components, so their CSS sits in `@layer dy.base`, shares one CSS Module, and renders inside `<Unstyled>` to keep Storybook's docs typography out. Docs pages aren't run as tests, so axe doesn't check this page in CI: check it with the Accessibility panel after changing it.

## Tests

Every story is a test (FS-05). The Vitest addon renders each story in headless Chromium through Playwright, runs its `play` function, then runs axe. `a11y.test: 'error'` makes any axe violation fail the test (A11Y-14).

Every story runs twice, once per color scheme, as the Vitest projects `storybook (dark)` and `storybook (light)`. Each project sets the toolbar's `colorScheme` global through the plugin's `initialGlobals`, and the shared preview applies it to the root before each story, so axe, the play functions and the Conformance stories all run in both schemes. `.storybook/vitest.setup.ts` fails a story that rendered in the wrong scheme, so a project can't quietly test the other one twice. To run one scheme, add `--project "storybook (light)*"`.

Two browser commands in `.storybook/browserCommands.mjs` let stories check what `userEvent` can't reach: `emulateMedia` for forced colors and reduced motion, and `forcePseudoState` for `:hover`, `:active` and `:focus-visible`. Stories call them through `getBrowserCommands()`, which returns `undefined` in the Storybook UI. They replace Vitest's general `cdp()` API, which Storybook keeps locked because unlocking it also allows file writes and code execution through the Vitest API.

Playwright's browser is not installed by `pnpm install`. Install it once per machine:

```sh
pnpm --filter @dy/storybook exec playwright install chromium
```

### Screenshots

Conformance stories check computed styles, which can't see layout, clipping, overflow or stacking. A few stories also compare a screenshot with a committed reference, using Vitest's `toMatchScreenshot`: Button's `Matrix` (every intent, variant and size) and Card's `Layout`. A story calls `matchScreenshot({ element, name })` from `@package-internal/utils/storybook`, which does nothing in the Storybook UI. During a test run it sets the viewport to 1440 by 900, the top of the fluid range, waits for fonts, blurs focus, disables animations and hides the caret, compares, then restores the viewport. `.storybook/matchScreenshot.ts` and `.storybook/screenshots.mjs` hold the details.

References sit beside their story, in `packages/react/src/components/<Name>/__screenshots__/<Name>.stories.tsx/`, named `<name>-<project>-<platform>.png`, such as `matrix-storybook-dark-chromium-linux.png`. Each color scheme's project writes its own reference, so every screenshot is compared in light and dark, and the project in the name keeps them apart.

Only CI's Linux runner writes references, because fonts and anti-aliasing render differently on macOS. A story compares its screenshot only when the reference for its platform is committed, so a local run on macOS, and any run before a story's first reference lands, skips the comparison rather than failing or writing a reference. Locally, a screenshot story only checks what its `play` function asserts.

Storybook locks file writes through the Vitest API. `vitest.config.mjs` unlocks them only when `CI` is set (`turbo.json` passes `CI` through to this task), so CI can write references and a mismatch's diff. When a screenshot doesn't match on CI, the run fails and uploads the `screenshot-diffs` artifact, holding the actual image and the diff.

To add or refresh references:

1. Push the branch, then run the **Screenshots** workflow on it: Actions, Screenshots, Run workflow, or `gh workflow run screenshots.yml --ref <branch>`.
2. When it finishes, download its artifact into the repository root, where it unpacks under its repository paths: `gh run download <run-id> --name screenshot-references`.
3. Look at every new or changed `*-linux.png` before committing it. A reference is what the next run must match, so commit only images that show the intended result.
4. Commit them, such as `test(button): refresh screenshot references`, and push. CI compares against them from then on.

Delete a story's reference to stop comparing it. To add a screenshot to a story, call `matchScreenshot` in its `play` function with a kebab-case name unique within the file, then run the workflow.
