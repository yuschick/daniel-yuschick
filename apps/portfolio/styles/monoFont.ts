import localFont from 'next/font/local';

/**
 * The monospace family for code, Atkinson Hyperlegible Mono, self-hosted and
 * subset to Latin. It sets one custom property, `--portfolio-font-family-mono`,
 * until Figma has a monospace variable (article, Token gaps 1). Only pages
 * with code download it, so it isn't preloaded.
 */
export const monoFont = localFont({
  adjustFontFallback: false,
  fallback: ['ui-monospace', 'monospace'],
  preload: false,
  src: [
    {
      path: '../assets/fonts/AtkinsonHyperlegibleMono-Latin-VariableFont_wght.woff2',
      style: 'normal',
      weight: '200 800',
    },
    {
      path: '../assets/fonts/AtkinsonHyperlegibleMono-Italic-Latin-VariableFont_wght.woff2',
      style: 'italic',
      weight: '200 800',
    },
  ],
  variable: '--portfolio-font-family-mono',
});
