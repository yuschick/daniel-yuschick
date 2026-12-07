import { Heading, Typography } from '@dy/react';

import styles from './page.module.css';
import { cx } from '../utils/cx';

export default function Home() {
  return (
    <main className={cx('stack', styles.page)}>
      <Heading as="h1">Daniel Yuschick</Heading>
      <Typography>Foundation in place. The site shell is next.</Typography>
    </main>
  );
}
