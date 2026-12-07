/**
 * The shared rules apply everywhere, with one exception. `styles/base.css`
 * holds the app's element defaults (`body`, `:root`), so like `@dy/css`'s
 * reset it can't follow the rule that selectors target only classes.
 *
 * @type {import('stylelint').Config}
 */
const config = {
  extends: ['@dy/configs/stylelint'],
  overrides: [
    {
      files: ['styles/base.css'],
      rules: {
        'defensive-css/require-pure-selectors': null,
      },
    },
  ],
};

export default config;
