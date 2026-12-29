import sharedConfig from '@dy/configs/stylelint';

/**
 * The shared rules apply everywhere, with one exception. `styles/base.css`
 * holds the app's element defaults (`body`, `:root`), so like `@dy/css`'s
 * reset it can't follow the rule that selectors target only classes. It also
 * defines the properties every page shares, so the other files may use them.
 *
 * @type {import('stylelint').Config}
 */
const config = {
  extends: ['@dy/configs/stylelint'],
  referenceFiles: [...sharedConfig.referenceFiles, 'styles/base.css'],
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
