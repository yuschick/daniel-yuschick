import type { PendingIndicatorProps } from './Button.types';

/**
 * The brand mark's four strokes in Figma's order (D71). Each one's copy waits
 * one travel behind it: the first two travel down their slant, the last two up
 * (D72). The travel itself is in `Button.module.css`.
 */
const STROKES = [
  {
    copyTransform: 'translate(63.94 -194)',
    path: 'M17.03 71.31h13.54l-17.03 51.37H0z',
  },
  {
    copyTransform: 'translate(63.94 -194)',
    path: 'M69.48 0h13.54L42.58 122.69H29.04z',
  },
  {
    copyTransform: 'translate(-63.94 194)',
    path: 'M77.02 71.31h13.55l-17.03 51.37H60z',
  },
  {
    copyTransform: 'translate(-63.94 194)',
    path: 'M105.46 71.31H119L78.56 194H65.01z',
  },
] as const;

/**
 * The animated brand mark a pending Button shows in place of its icon. It's
 * decorative, because the label says what's happening, and internal to Button
 * (D70).
 */
export const PendingIndicator = function PendingIndicator({
  // Intentionally `undefined` when unset: `useButton` always resolves it (RX-03).
  className,
}: PendingIndicatorProps) {
  return (
    <svg aria-hidden="true" className={className} viewBox="-37.5 0 194 194">
      {STROKES.map(({ copyTransform, path }) => (
        <g key={path}>
          <path d={path} fill="currentColor" />
          <path d={path} fill="currentColor" transform={copyTransform} />
        </g>
      ))}
    </svg>
  );
};
