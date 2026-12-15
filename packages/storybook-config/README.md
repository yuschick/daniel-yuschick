# `@dy/storybook-config`

The Storybook preview every story in the monorepo is written against. It holds the one `definePreview` call (CSF 4) and the theme Storybook's UI and docs pages share.

| Export                         | Holds                                                                                            |
| :----------------------------- | :----------------------------------------------------------------------------------------------- |
| `@dy/storybook-config/preview` | `preview`: the addons, the autodocs tag and the parameters every story gets, such as axe testing |
| `@dy/storybook-config/theme`   | `theme`: Storybook's UI theme, read from the token manifest                                      |

## Why it's its own package

A CSF 4 story builds its meta and stories from the preview it imports (`preview.meta(...)`, then `meta.story(...)`), and Storybook allows one preview per project. The stories live in `@dy/react` and the Storybook site lives in `apps/docs`, which depends on `@dy/react`. Keeping the preview here gives both a dependency that points one way:

```text
@dy/storybook-config ◀── @dy/react (stories, dev only)
          ▲                   ▲
          └──── apps/docs ────┘
```

`apps/docs/.storybook/preview.ts` re-exports `preview` as the config folder's default export, after importing the global CSS. Like any app that uses `@dy/react`, the docs app supplies that CSS. Nothing here imports `@dy/react`, so the arrows never loop.

Stories import it by name:

```ts
import { preview } from '@dy/storybook-config/preview';

const meta = preview.meta({ title: 'Components/Button', component: Button });

export const Default = meta.story({});
```

Storybook recognizes a CSF 4 story by an import path ending in `/preview`, so keep the export's name.
