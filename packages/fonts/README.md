# `@dy/fonts`

The DY Design System's typefaces, self-hosted. Each is the family behind font-family tokens in [`@dy/tokens`](../tokens/README.md):

| Family                                                                                       | Tokens                                              |
| :------------------------------------------------------------------------------------------- | :-------------------------------------------------- |
| [Inclusive Sans](https://github.com/LivKing/Inclusive-Sans)                                  | `--dy-font-family-body`, `--dy-font-family-heading` |
| [Atkinson Hyperlegible Mono](https://github.com/googlefonts/atkinson-hyperlegible-next-mono) | `--dy-font-family-code`                             |

## Use

```ts
import '@dy/fonts/inclusive-sans.css';
import '@dy/fonts/atkinson-hyperlegible-mono.css';
import '@dy/tokens/css/dy.css';
```

The CSS only declares the font faces. It doesn't apply them: components do that through the font-family tokens. A browser downloads a font only when text on the page uses it, so pages without code never load the monospace files.

To stop text from shifting when the font swaps in, preload the roman file by importing it from `./assets/*`, as the [portfolio's layout](../../apps/portfolio/app/layout.tsx) does. The bundler then gives the preload the same URL as the `@font-face` rule, so the font downloads once.

There's no CDN and no build step. The `@font-face` rules point at the font files with relative `url()`s, so the consumer's bundler (Vite, Next.js) copies, fingerprints and serves them with the rest of the app.

| Export                             | Contains                                                                 |
| :--------------------------------- | :----------------------------------------------------------------------- |
| `./inclusive-sans.css`             | Inclusive Sans's `@font-face` rules                                      |
| `./atkinson-hyperlegible-mono.css` | Atkinson Hyperlegible Mono's `@font-face` rules                          |
| `./assets/*`                       | The raw files, for `<link rel="preload">` or for serving as static files |

## What's in it, and why

- **Variable fonts only.** One file per style (roman and italic) covers every weight. Each `@font-face` declares the font's own `wght` axis as its `font-weight` (`300 700` for Inclusive Sans, `200 800` for Atkinson Hyperlegible Mono), so every weight token resolves, including any added later. The static per-weight files aren't shipped.
- **WOFF2 only.** Every supported browser reads it, and it's the smallest format, so there's no TTF fallback.
- **`font-display: swap`.** Text renders right away in the fallback stack from the token (`system-ui, sans-serif`, or `ui-monospace, monospace` for code), then swaps in the font once it loads.
- **The family name is the contract.** It must match the token value (such as `"Inclusive Sans"`) exactly, and a change to either has to change both. That's also why Next.js's `next/font/local` doesn't fit: it renames the family.
- **One license per family:** [`OFL-InclusiveSans.txt`](assets/OFL-InclusiveSans.txt) and [`OFL-AtkinsonHyperlegibleMono.txt`](assets/OFL-AtkinsonHyperlegibleMono.txt). The SIL Open Font License requires the license to travel with the font files.

- **Subset to Latin.** The files keep only the characters in Google Fonts' `latin` range: Basic Latin and Latin-1 (which covers Finnish, Swedish and most Western European languages), common punctuation, `€` and `™`. That cuts each Inclusive Sans file by about 35% (roman 45.9 → 30.0 KB, italic 48.2 → 31.6 KB). The `wght` axis, kerning and every OpenType feature are kept. `unicode-range` declares the same range, so any other character renders in the fallback stack. If the site needs Latin Extended (for example Polish or Czech), add a second subset file with its own `@font-face` and `unicode-range`. The browser then downloads it only on pages that use those characters.

Not done yet: a metric-matched fallback face (`size-adjust`) to reduce layout shift while the font loads. It needs the fallback stack in the token to change in Figma.

## Regenerating the subsets

The files were made with [fonttools](https://github.com/fonttools/fonttools) 4.60.2 (with `brotli`), which isn't a dependency of this repo. Install it in a throwaway Python environment, then run this once per style, from the full variable font downloaded from Google Fonts ([Inclusive Sans](https://fonts.google.com/specimen/Inclusive+Sans), [Atkinson Hyperlegible Mono](https://fonts.google.com/specimen/Atkinson+Hyperlegible+Mono)):

```sh
pyftsubset InclusiveSans-VariableFont_wght.ttf \
  --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD" \
  --layout-features='*' \
  --flavor=woff2 \
  --output-file=InclusiveSans-Latin-VariableFont_wght.woff2
```

Keep `--unicodes` and the `unicode-range` in each CSS file identical.

## Lint

[`stylelint.config.js`](stylelint.config.js) extends the shared config, with one exception: inside `@font-face`, `font-weight` is a descriptor stating the range a font file covers, not a style, so it takes a numeric range instead of a weight token (CSS-07). Every other shared rule applies.

## Scripts

- `pnpm lint`: ESLint and Stylelint
