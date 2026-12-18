# DY Design System — Standards

The single source of truth for how code in this repo is written. Each file covers one domain, and every rule carries a permanent ID so it can be cited in reviews, lint messages and AI output (e.g. "violates `RX-04`").

| File                           | IDs      | Applies to          | Governs                                     |
| :----------------------------- | :------- | :------------------ | :------------------------------------------ |
| [a11y.md](a11y.md)             | `A11Y-*` | `**/*.{tsx,css}`    | Accessibility (release-blocking)            |
| [css.md](css.md)               | `CSS-*`  | `**/*.css`          | Component stylesheets                       |
| [general.md](general.md)       | `GEN-*`  | Everything          | Lint discipline, naming, American English   |
| [props.md](props.md)           | `PROP-*` | `**/*.{ts,tsx}`     | Public prop names, values and defaults      |
| [react.md](react.md)           | `RX-*`   | `**/*.tsx`          | Component definition, state and composition |
| [structure.md](structure.md)   | `FS-*`   | `packages/react/**` | File and directory structure                |
| [typescript.md](typescript.md) | `TS-*`   | `**/*.{ts,tsx}`     | Types, interfaces and functions             |

## Precedence

1. `A11Y-*` rules win over any conflicting rule.
2. Otherwise, the more specific rule wins.
3. The paired ✅/❌ examples are authoritative.
4. The [Shared Type Registry](props.md#shared-type-registry) is the source of truth for shared prop values and defaults.

## Enforced vs. advisory

A rule a tool enforces fails the build. Every rule not listed here is **advisory**: it relies on review, so apply it deliberately.

| Enforced by                                            | Rules                                                                                                                                                                    |
| :----------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint (`@dy/configs/eslint`)                          | GEN-01, GEN-02, TS-06, TS-07, TS-09 (`as const` in functions), RX-04, RX-05, FS-06                                                                                       |
| ESLint, custom `dy` rules (`@dy/configs/eslint-react`) | RX-01 (display names), RX-02, RX-06, TS-01 (rest spread name), TS-05 (hook return types), A11Y-04 (aria-* only on components that declare it)                            |
| ESLint, `jsx-a11y-x` strict                            | The statically checkable part of `A11Y-*`                                                                                                                                |
| Stylelint (`@dy/configs/stylelint`)                    | CSS-01, CSS-02, CSS-07 (tokens only), CSS-08 (system colors), CSS-10, CSS-14                                                                                             |
| TypeScript                                             | TS-08 and RX-07 (invalid prop combinations)                                                                                                                              |
| Token build (`@dy/tokens`)                             | No primitive or theme tokens in CSS, exact OKLCH round-trip, WCAG contrast pairs                                                                                         |
| `/implement` gates and hooks                           | The spec's exact API and tokens, FS-07 stories and props table rows, A11Y-14 keyboard stories, the scope of a build, GEN-01 suppressions, human approval of shared rules |

Judgment calls (for example `PROP-01`, `PROP-03`, `RX-08`, `RX-09`) and behavior in `A11Y-*` need a human or reviewer pass. Keyboard support is tested in Storybook, and screen reader output is checked by hand. Tests and axe checks come with each component, not before.

## How these files are loaded

- **Claude Code:** each file is symlinked into `.claude/rules/`. Files with a `paths` field load only when Claude reads or edits a matching file; `general.md` has no `paths` field, so it always loads.
- **GitHub Copilot:** the `applyTo` field scopes each file the same way.

Keep both `paths` and `applyTo` in sync when changing a file's scope.

## Adding or changing a rule

- Use the next unused number in the domain (e.g. `TS-09`). Never reuse a retired ID.
- Write rules with **MUST** / **MUST NOT**, followed by a ✅/❌ example.
- Add a matching line to the file's Pre-Submission Checklist.
- Add a new domain as a new file here, a symlink in `.claude/rules/`, and a row in the table above.
