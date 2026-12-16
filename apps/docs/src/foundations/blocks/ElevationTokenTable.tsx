import { Unstyled } from '@storybook/addon-docs/blocks';

import { ScrollRegion } from '@dy/react';

import styles from './blocks.module.css';
import { customProperties } from './customProperties';
import { formatModeName, getTokens } from './manifest';
import { TokenName } from './TokenName';

export interface ElevationTokenTableProps {
  /** Names the table for assistive technology. */
  labelText: string;
  /** Documents every token under this prefix, e.g. `dy-elevation`. */
  prefix: string;
}

/**
 * Elevation tokens, each drawn as a floating surface casting its shadow. The
 * tile keeps a transparent border, as every floating element must, so forced
 * colors mode still draws its frame (CSS-08).
 */
export const ElevationTokenTable = function ElevationTokenTable({
  prefix,
  labelText,
}: ElevationTokenTableProps) {
  const tokens = getTokens({ prefix });

  return (
    <Unstyled>
      <div className={[styles.block, styles.scroller].join(' ')}>
        <ScrollRegion aria-label={labelText}>
          <table className={styles.table}>
            <caption className={styles['visually-hidden']}>{labelText}</caption>
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Value</th>
                <th scope="col">
                  <span className={styles['visually-hidden']}>Preview</span>
                </th>
                <th scope="col">Usage</th>
              </tr>
            </thead>
            <tbody>
              {tokens.map((token) => (
                <tr key={token.name}>
                  <th scope="row">
                    <TokenName name={token.name} />
                  </th>
                  <td>
                    {/* One line per mode: the shadow color changes with it */}
                    {token.modes ? (
                      <ul className={styles['mode-values']}>
                        {Object.entries(token.modes).map(([mode, value]) => (
                          <li key={mode}>
                            {formatModeName({ mode })}{' '}
                            <code className={styles.value}>{value}</code>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <code className={styles.value}>{token.value}</code>
                    )}
                  </td>
                  <td>
                    <div
                      aria-hidden="true"
                      className={styles.elevation}
                      style={customProperties({
                        properties: {
                          '--tile-elevation': `var(--${token.name})`,
                        },
                      })}
                    />
                  </td>
                  <td className={styles.description}>{token.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      </div>
    </Unstyled>
  );
};
