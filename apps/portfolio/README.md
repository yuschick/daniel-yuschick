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

The contact form also needs a Vercel Firewall rate limit on every `POST`, whatever the path ([`specs/contact.md`](specs/contact.md), D15).
