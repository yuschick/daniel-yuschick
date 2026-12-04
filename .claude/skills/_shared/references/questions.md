# When to ask the approver

`/spec` and `/implement` share this policy. The system is small, and its goals are simplicity and consistency, so most questions are already answered somewhere in the repo. **Settle what the repo settles, and ask only what it can't.** An answer you settle from a source isn't a guess: it cites that source, and the approver still sees it in the PR.

## Settle it, in this order

1. **Accessibility.** `A11Y-*` wins over everything, including Figma and precedent. When accessibility and another goal pull apart, choose the accessible option.
2. **Figma facts and the standards** in `<paths.standards>/`. Terminology, shared props, values and defaults come from `PROP-*` and its Shared Prop and Type Registries, never from a new name.
3. **Precedent.** A built component that already made this choice: its spec's Decisions under `<paths.specs>/` and its code under `<paths.components>/`. Follow it, and cite it as `<component>/D<n>`, such as `button/D12`. When two precedents disagree, the more recent spec wins, unless that would break an `A11Y-*` rule.
4. **The simplest option.** The fewest props, values and variants that meet Figma and the standards. Don't add an option, a configuration or an escape hatch nobody asked for, and leave out what Figma doesn't show. Record the choice with the rule that drives it, such as `PROP-01`, or the precedent it matches.

## Ask only when all of these hold

- It's a question of **function, accessibility, usability or public API**: what the component does, how someone perceives or operates it, or what a consumer writes.
- None of the sources above settles it, or two of them conflict in a way the order above doesn't resolve.
- The answer changes what gets built.

Also ask, whatever the sources say, before you go against a recorded precedent, add a dependency, change a shared rule or the registry, or take a token Figma doesn't have.

## Never ask about

- Wording, typos, formatting, table padding or the order of rows.
- A name, value or default that `PROP-*`, the registries or a precedent already fixes.
- Which token a layer uses, when the facts say.
- How stories, docs or tests are written, beyond what the spec and standards require.
- Anything you'd decide the same way for every component.

## How to ask

Batch the open questions: put up to four in one `AskUserQuestion`, each standing on its own, with your recommendation first and its trade-off. Don't ask one at a time when the questions are independent. Record each answer in Decisions, citing `<approver>`.

## Record what you settled

Every settled question goes in the spec's Decisions, with its source: a rule ID, a precedent such as `button/D12`, or `figma`. The PR lists them, so the approver can overturn one when reviewing it instead of answering it up front.
