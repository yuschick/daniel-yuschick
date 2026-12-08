import { createNextConfig } from '@dy/configs/eslint-react';

export default [
  ...createNextConfig({ tsconfigRootDir: import.meta.dirname }),
  {
    // Ambient declarations of Next's static asset imports describe a module
    // that default-exports its image, as App Router files must (RX-04's tool
    // exception).
    files: ['assets/**/*.d.ts'],
    rules: {
      'import-x/no-default-export': 'off',
    },
  },
];
