---
component: <Component>
figmaNode: <node-id>
factsHash: <hash from the facts file>
---

# <Component>

Add `internal: true` to the front matter only for a component the package never exports, such as one that other components share. `/implement` then builds it in `<paths.internalComponents>/`, exports it only from `<paths.internalBarrel>`, and fails if a public barrel names it.

## Purpose

One or two sentences on what it's for and what it renders.

## Anatomy

The exact DOM structure, layout and how content wraps. Say whether children need an internal wrapper.

## API

Every Figma property appears here or under Out of scope. A row citing `figma` must name a real Figma property, with matching values and default.

| Prop | Type | Values | Default | Figma | Source |
| :--- | :--- | :----- | :------ | :---- | :----- |

## Parts

Only for a compound component. Each part is a sibling file exposed as a static property of the root, such as `Popover.Trigger`, with a `### <Root>.<Part>` heading and a props table shaped like API's. A part with its own Figma component is also listed in the front matter as `parts.<part>: <node-id> <facts hash>`, and each of its Figma properties appears in its table's Figma column or under Out of scope.

## Figma tokens

Paste the output of `check-spec.js --print-rows`. Never edit it by hand.

## Figma tokens: <part>

Only for a part with its own facts: the output of `check-spec.js --print-rows --facts <part facts>`. Never edit it by hand.

## Additional tokens

Values Figma can't express. These can't cite `figma`.

| Token | Use | Source |
| :---- | :-- | :----- |

## Behavior and accessibility

Name the WAI-ARIA pattern. Commonly missed, so settle each one that applies:

- **State precedence:** what shows when states combine, such as focused and hovered, or hovered and pressed.
- **Logic location:** whether RX-09 calls for an internal hook, and where any required comments go.
- **Contrast surfaces:** which surface each pair is measured against, including elements with no fill.
- **Overrides:** what happens when consumer attributes conflict with a prop.
- **Forced colors, reduced motion, text resizing and long content.**
- **Reset baseline:** every page loads `@dy/css/reset.css`, which sets `margin` and `padding` to zero on every element and pseudo-element, makes media block-level, and keeps list markers unless a list has `role="list"`. Native elements such as `button`, `input`, `fieldset`, `dialog` and `ul` start with no spacing, so every padding, margin and gap the component shows needs a token row. None may rely on a browser default.

| Requirement | Source |
| :---------- | :----- |

## Out of scope

Anything here appearing in the build is scope creep and fails review.

A Figma tokens row whose token code must not use, because design draws something CSS expresses another way, gets a row here whose Item starts with that token in backticks, such as `` `--dy-border-radius-rounded-focus` in code; the outline follows the border-radius ``. When the token's Figma description says `Figma only:`, `check-spec` requires this row and prints it to add. `/implement` then neither requires that token in the CSS nor allows it.

| Item | Figma | Source |
| :--- | :---- | :----- |

## Decisions

Every fact question must be named under Resolves. A Source is `figma`, a rule ID, another decision of this spec, the approver, or a built component's decision this one follows, such as `button/D12`.

| ID  | Decision | Resolves | Source |
| :-- | :------- | :------- | :----- |

## Open questions

None.
