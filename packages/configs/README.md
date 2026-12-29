# `@dy/configs`

Shared tooling configuration for every package: ESLint, Stylelint and TypeScript. Each tool has its own subpath export, so a tool loads only its own config and plugins.

| Export                          | Provides                                         |
| :------------------------------ | :----------------------------------------------- |
| `@dy/configs/eslint`            | `createBaseConfig`                               |
| `@dy/configs/eslint-react`      | `createReactConfig`, `createNextConfig`          |
| `@dy/configs/stylelint`         | The Stylelint config (default export)            |
| `@dy/configs/typescript/*.json` | `base.json`, `nextjs.json`, `react-library.json` |

Formatting is Prettier's job (see the root `prettier.config.mjs`); these configs turn off rules that would conflict with it.

## ESLint

```js
// eslint.config.js: pick the one that matches the package
import { createBaseConfig } from '@dy/configs/eslint';
import { createReactConfig } from '@dy/configs/eslint-react';
import { createNextConfig } from '@dy/configs/eslint-react';

export default createReactConfig({ tsconfigRootDir: import.meta.dirname });
```

- **Base:** JavaScript, TypeScript (type-aware, `strictTypeChecked`), imports, disable-comment discipline, Turborepo env vars and the `dy` plugin. `tsconfigRootDir` points type-aware linting at the package's `tsconfig.json`.
- **React:** adds React (`@eslint-react`, strict type-checked), hooks, accessibility (`jsx-a11y-x`, strict) and the React `dy` rules. Stories (`*.stories.tsx`) and `internal/` files may define several components and use default exports.
- **Next.js:** adds Core Web Vitals rules and allows default exports in App Router files.

### Custom `dy` rules

Rules for standards that no published plugin covers. Each lives in [`eslint/plugin/rules/`](eslint/plugin/rules) with a test next to it (`pnpm test`). The base config registers the plugin and turns on `dy/suppression-resolution`; the React config turns on the rest.

| Rule                        | Standard | Requires                                                                                                              |
| :-------------------------- | :------- | :-------------------------------------------------------------------------------------------------------------------- |
| `dy/one-component-per-file` | RX-06    | One JSX-rendering component per file                                                                                  |
| `dy/ref-naming`             | RX-02    | Components: `ref: externalRef` and `internal*Ref`; hooks and utilities: refs end in `Ref`                             |
| `dy/rest-spread-name`       | TS-01    | Remaining props named `...htmlAttributes` or `...[component]AndHTMLAttributes`                                        |
| `dy/suppression-resolution` | GEN-01   | An `eslint-disable*` names its rule; it and `@ts-expect-error` say why after `--` and give a TODO or a tracking issue |

### Other rules backing the standards

| Rule                                              | Standard |
| :------------------------------------------------ | :------- |
| `@eslint-community/eslint-comments/*`             | GEN-01   |
| `@typescript-eslint/ban-ts-comment` (preset)      | GEN-01   |
| `id-length`                                       | GEN-02   |
| `import-x/no-default-export`                      | RX-04    |
| `no-restricted-imports` (`@dy/react/*`)           | RX-05    |
| `no-restricted-syntax` (`export * from`)          | RX-05    |
| `no-restricted-syntax` (`enum`)                   | TS-07    |
| `@typescript-eslint/no-explicit-any` (preset)     | TS-06    |
| `@eslint-react/no-forward-ref` (preset)           | RX-01    |
| `@eslint-react/no-missing-component-display-name` | RX-01    |
| `no-restricted-syntax` (`displayName` assignment) | RX-01    |
| `jsx-a11y-x/*` (strict preset)                    | A11Y-\*  |

### Why TypeScript 6 is a dependency

The repo uses TypeScript 7, the native Go port, which doesn't include the JavaScript compiler API that `typescript-eslint` depends on. This package installs TypeScript 6.0.3 only so ESLint can parse TypeScript; type-checking and builds still use TypeScript 7. Remove it once `typescript-eslint` supports TypeScript 7.

## Stylelint

```js
// stylelint.config.js
/** @type {import('stylelint').Config} */
const config = {
  extends: ['@dy/configs/stylelint'],
};

export default config;
```

Native CSS only: no preprocessors or PostCSS plugins. Extend the config rather than re-exporting it, so Stylelint resolves its plugins from this package.

It reads the system tokens from `packages/tokens/dist/`. Turbo builds them before `lint` and `test`; before running Stylelint directly in a fresh checkout, run `pnpm turbo run build --filter=@dy/tokens`. A package that sets its own `referenceFiles` replaces the shared list, so spread `sharedConfig.referenceFiles` into it.

| Rule                                                    | Standard |
| :------------------------------------------------------ | :------- |
| `selector-class-pattern` (kebab-case)                   | CSS-01   |
| `defensive-css/require-at-layer` (`dy.*` layers)        | CSS-02   |
| `declaration-property-value-allowed-list` (tokens only) | CSS-07   |
| `no-unknown-custom-properties` (no mistyped tokens)     | CSS-07   |
| `logical-css/*`                                         | CSS-10   |
| `reportDescriptionlessDisables`                         | GEN-01   |

Allowed cascade layers: `dy.base`, `dy.react`, `dy.reset`, `dy.themes`, `dy.tokens`, `dy.utilities`. Their order is owned by [`@dy/css`](../css/README.md), whose tests keep this list identical to it.

## TypeScript

```json
{
  "extends": "@dy/configs/typescript/react-library.json"
}
```

`base.json` is strict with `noUncheckedIndexedAccess`; `react-library.json` adds JSX, and `nextjs.json` adds the Next.js plugin and bundler resolution.
