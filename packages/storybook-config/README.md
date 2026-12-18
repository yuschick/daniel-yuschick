# `@dy/storybook-config`

The Storybook preview every story in the monorepo is written against. It holds the one `definePreview` call (CSF 4) and the theme Storybook's UI and docs pages share.

| Export                         | Holds                                                                                                                                                 |
| :----------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@dy/storybook-config/preview` | `preview`: the addons, globals and parameters every story gets, such as axe testing. `previewAnnotations`: the same, for the docs app's config folder |
| `@dy/storybook-config/theme`   | `themes`: Storybook's light and dark themes, read from the token manifest, and the `colorScheme` global's name                                        |

## Why it's its own package

A CSF 4 story builds its meta and stories from the preview it imports (`preview.meta(...)`, then `meta.story(...)`), and Storybook allows one preview per project. The stories live in `@dy/react` and the Storybook site lives in `apps/docs`, which depends on `@dy/react`. Keeping the preview here gives both a dependency that points one way:

```text
@dy/storybook-config ◀── @dy/react (stories, dev only)
          ▲                   ▲
          └──── apps/docs ────┘
```

`apps/docs/.storybook/preview.ts` builds the config folder's preview from `previewAnnotations`, after importing the global CSS, and adds the project's tags, which Storybook only reads from that file. Like any app that uses `@dy/react`, the docs app supplies that CSS. Nothing here imports `@dy/react`, so the arrows never loop.

Stories import it by name:

```ts
import { preview } from '@dy/storybook-config/preview';

const meta = preview.meta({ title: 'Components/Button', component: Button });

export const Default = meta.story({});
```

Storybook recognizes a CSF 4 story by an import path ending in `/preview`, so keep the export's name.

## Light and dark

Both themes are Storybook's native ones, built with `create()`. Storybook has no switch between them, so the docs app's toolbar adds one, which sets the `colorScheme` global. Here, `colorScheme.ts` follows that global on Storybook's channel and sets `color-scheme` on the preview's root, which flips every token, and `ThemedDocsContainer` gives docs pages the matching theme. Tests have no toolbar or channel, so the preview also applies the global in a `beforeEach`; the docs app's Vitest config runs every story once with each scheme as its initial global.
