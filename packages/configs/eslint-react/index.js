import eslintReact from '@eslint-react/eslint-plugin';
import nextPlugin from '@next/eslint-plugin-next';
import { defineConfig } from 'eslint/config';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import reactHooks from 'eslint-plugin-react-hooks';

import { createBaseConfig, restrictedSyntax } from '../eslint/index.js';

/**
 * The shared ESLint configuration for React packages: the base config plus
 * React, hooks and accessibility rules, and the React `dy` rules (the base
 * config registers the `dy` plugin).
 *
 * @param {{ tsconfigRootDir: string }} options
 * @returns {import('eslint').Linter.Config[]}
 */
export function createReactConfig({ tsconfigRootDir }) {
  return defineConfig(
    createBaseConfig({ tsconfigRootDir }),
    {
      files: ['**/*.{ts,tsx}'],
      extends: [
        eslintReact.configs['strict-type-checked'],
        reactHooks.configs.flat.recommended,
        jsxA11y.configs.strict,
      ],
      rules: {
        // RX-08: compound components validate their direct children with
        // React.Children.forEach, which this rule would forbid.
        '@eslint-react/no-children-for-each': 'off',
        // RX-01: components are named functions, so their display name is derived
        '@eslint-react/no-missing-component-display-name': 'error',
        // TS-05: a hook declares its return type, named Use[HookName]Return
        'dy/hook-return-name': 'error',
        // A11Y-04: TypeScript accepts any aria-* attribute on a component, even
        // one that drops it, so the props type is checked instead
        'dy/no-undeclared-aria-props': 'error',
        'dy/one-component-per-file': 'error',
        'dy/ref-naming': 'error',
        'dy/rest-spread-name': 'error',
        // @dy/css's reset removes markers only from lists with role="list",
        // and the explicit role keeps the list semantics Safari drops from
        // lists without markers (A11Y-13). So that role isn't redundant.
        'jsx-a11y-x/no-redundant-roles': [
          'error',
          // nav: ['navigation'] is the plugin's own default, kept
          { menu: ['list'], nav: ['navigation'], ol: ['list'], ul: ['list'] },
        ],
        'no-restricted-syntax': [
          'error',
          ...restrictedSyntax,
          {
            selector:
              "AssignmentExpression > MemberExpression.left[property.name='displayName']",
            message:
              'Name the render function instead of assigning displayName (RX-01).',
          },
        ],
      },
    },
    // Stories and internal utilities
    {
      files: ['**/*.stories.tsx', '**/internal/**'],
      rules: {
        'dy/one-component-per-file': 'off',
        // Storybook requires a default export for the story metadata object
        'import-x/no-default-export': 'off',
        // Only the displayName rule is lifted: RX-05, TS-07 and TS-09 hold here too
        'no-restricted-syntax': ['error', ...restrictedSyntax],
        'react-hooks/rules-of-hooks': 'warn',
      },
    },
  );
}

/**
 * The shared ESLint configuration for Next.js apps: the React config plus the
 * Next.js Core Web Vitals rules.
 *
 * @param {{ tsconfigRootDir: string }} options
 * @returns {import('eslint').Linter.Config[]}
 */
export function createNextConfig({ tsconfigRootDir }) {
  return defineConfig(
    createReactConfig({ tsconfigRootDir }),
    {
      extends: [nextPlugin.configs['core-web-vitals']],
    },
    {
      // App Router files, and its metadata routes, must default-export
      files: [
        '**/app/**/{default,error,global-error,layout,loading,not-found,page,template}.tsx',
        '**/app/**/{manifest,robots,sitemap}.ts',
      ],
      rules: {
        'import-x/no-default-export': 'off',
      },
    },
  );
}
