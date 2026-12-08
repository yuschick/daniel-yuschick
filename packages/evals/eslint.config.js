import { createBaseConfig } from '@dy/configs/eslint';

export default [...createBaseConfig({ tsconfigRootDir: import.meta.dirname })];
