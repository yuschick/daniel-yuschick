import styles from './blocks.module.css';
import { formatFluidEnds, toPixels } from './manifest';
import type { DocumentedToken } from './manifest';

export interface TokenValueProps {
  /** The token whose CSS value to show. */
  token: DocumentedToken;
}

/**
 * A token's CSS value, followed by its px equivalent, or by both of its ends
 * when it's fluid.
 */
export const TokenValue = function TokenValue({ token }: TokenValueProps) {
  const detail = formatFluidEnds({ token }) ?? toPixels({ value: token.value });

  return (
    <>
      <code className={styles.value}>{token.value}</code>
      {detail && <span className={styles.description}> · {detail}</span>}
    </>
  );
};
