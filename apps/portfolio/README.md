# Portfolio

[danielyuschick.com](https://danielyuschick.com): a Next.js app, and the one product [`@dy/react`](../../packages/react) and its tokens serve. Every page but Contact is prerendered.

```bash
pnpm install
pnpm turbo run dev --filter=portfolio # localhost:3000, with the packages it uses
```

## Where things live

| Path        | Holds                                                                                          |
| :---------- | :--------------------------------------------------------------------------------------------- |
| `app/`      | Routes, and nothing else: each page composes patterns                                          |
| `content/`  | Every word on the site, typed. A page and its Markdown twin read the same object               |
| `patterns/` | The app's own components, built from `@dy/react`. Each is a folder, imported by name           |
| `markdown/` | The Markdown twins, and the registry of every page (`pages.ts`)                                |
| `styles/`   | Global CSS: element defaults, and the layout classes (`stack`, `cluster`, `grid`, `page-grid`) |
| `utils/`    | Functions with no markup                                                                       |
| `specs/`    | One approved spec per page. `home-shell.md` and `home-sections.md` hold the site-wide rules    |

## Building in the app

A pattern follows the same [`brain/standards`](../../brain/standards) as `@dy/react`, with the differences below. [`specs/home-shell.md`](specs/home-shell.md) D1 to D3 is the contract; this is the short version.

- **API.** A pattern's props, as its spec lists them, are its whole API: no native attributes and no `ref`. So TS-01's native extension and `SanitizedHTMLAttributes`, and RX-10's `internalProps`/`mergeProps` shape, don't apply. With no `id` prop, RX-12's `useResolvedId` doesn't either: call React's `useId`.
- **Helpers.** `@dy/react`'s `cx`, `mergeProps` and `useResolvedId` are internal, not exported. The app has its own `cx` in [`utils/cx.ts`](utils/cx.ts).
- **CSS.** Each pattern has its own CSS module, in `@layer dy.react` (CSS-02). It styles only elements it renders: library components take no `className` or `style`, so a pattern sizes or places one through a wrapper it owns.
- **Layout.** Layout is the global compositions in [`styles/compositions.css`](styles/compositions.css): `stack`, `cluster`, `grid` and `switcher`, in `dy.base`. Join one to the module class, as in `cx('stack', styles.hero)`, and set its custom properties in the module. Layout responds to the container, not the viewport: no `@media` for layout.
- **Sections.** A content band on a page is a `Section` (`@portfolio-patterns/Section`): a `<section aria-labelledby>` pointing at its own `h2`, with the shared block rhythm.
- **Imports.** Import a pattern from its own folder, `@portfolio-patterns/<Name>`. There's no barrel.
- **Tests.** Every hook and utility has a sibling test, run by the app's Vitest. They import `@dy/react` from its build, so build the packages first in a fresh checkout (`pnpm turbo run build --filter=@dy/react...`).

## Adding a page

1. Write its spec with `/spec`, and build it with `/implement`.
2. Put its copy in `content/`.
3. Add one entry to `markdown/pages.ts`: its title, description and twin. Its `<head>`, `/llms.txt` and `/sitemap.xml` all come from that entry, and a test fails without it.
4. Wrap it in `PageMain`, with its first band in `PageLayout`.

An article is one file in `content/articles/`, and a case study one file in `content/case-studies/`, each added to its folder's list (`articles.ts`, `case-studies.ts`). Both then reach every list, the twins, the sitemap and the feed on their own.

## Environment

| Variable         | For                                                                                 |
| :--------------- | :---------------------------------------------------------------------------------- |
| `RESEND_API_KEY` | Sending the contact form. Without it, the form shows its failed state               |
| `CONTACT_FROM`   | Optional: the sending address, once a domain is verified in Resend. An address only |

The contact form also needs a Vercel Firewall rate limit on form posts to any path ([`specs/contact.md`](specs/contact.md), D15).
