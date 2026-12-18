import { hookReturnName } from './rules/hook-return-name.js';
import { noUndeclaredAriaProps } from './rules/no-undeclared-aria-props.js';
import { oneComponentPerFile } from './rules/one-component-per-file.js';
import { refNaming } from './rules/ref-naming.js';
import { restSpreadName } from './rules/rest-spread-name.js';
import { suppressionResolution } from './rules/suppression-resolution.js';

/**
 * Rules for DY Design System standards that no published plugin covers.
 * Registered under the `dy` namespace, e.g. `dy/ref-naming`, by the base
 * config; the React config turns on the React rules.
 */
export const dyPlugin = {
  meta: { name: 'eslint-plugin-dy' },
  rules: {
    'hook-return-name': hookReturnName,
    'no-undeclared-aria-props': noUndeclaredAriaProps,
    'one-component-per-file': oneComponentPerFile,
    'ref-naming': refNaming,
    'rest-spread-name': restSpreadName,
    'suppression-resolution': suppressionResolution,
  },
};
