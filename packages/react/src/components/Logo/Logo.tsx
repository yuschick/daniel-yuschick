import { getLogoProps } from './getLogoProps';
import type { LogoProps } from './Logo.types';

/**
 * The mark's four strokes, in Figma's order. While animated, each one's copies
 * trail it by whole travels along its slant, so the first and third strokes'
 * copies wait above them, and the second and fourth strokes' wait below (D17).
 * The travel itself is in `Logo.module.css`.
 */
const STROKES = [
  {
    copyOffset: { horizontal: 63.94, vertical: -194 },
    path: 'M17.0276 71.3135H30.5724L13.5447 122.686H0L17.0276 71.3135Z',
  },
  {
    copyOffset: { horizontal: -63.94, vertical: 194 },
    path: 'M77.0228 71.3135H90.5675L73.5398 122.686H59.9951L77.0228 71.3135Z',
  },
  {
    copyOffset: { horizontal: 63.94, vertical: -194 },
    path: 'M69.4758 0H83.0206L42.5799 122.686H29.0352L69.4758 0Z',
  },
  {
    copyOffset: { horizontal: -63.94, vertical: 194 },
    path: 'M105.455 71.3135H119L78.5594 194H65.0146L105.455 71.3135Z',
  },
] as const;

// One copy for each cycle, so the last lands where the stroke began (D17).
const COPY_TRAVELS = [1, 2, 3] as const;

export const Logo = function Logo({
  ref: externalRef,
  isAnimated = false,
  lockup = 'mark',
  size = 'm',
  ...htmlAttributes
}: LogoProps) {
  const { rootProps, svgProps } = getLogoProps({
    htmlAttributes,
    isAnimated,
    lockup,
    size,
  });

  return (
    <span ref={externalRef} {...rootProps}>
      <svg {...svgProps}>
        {STROKES.map(({ copyOffset, path }) => (
          <g key={path}>
            <path d={path} fill="currentColor" />
            {isAnimated &&
              COPY_TRAVELS.map((travels) => (
                <path
                  d={path}
                  fill="currentColor"
                  key={travels}
                  transform={`translate(${String(copyOffset.horizontal * travels)} ${String(copyOffset.vertical * travels)})`}
                />
              ))}
          </g>
        ))}
      </svg>
      {lockup === 'full' && <span>Daniel Yuschick</span>}
    </span>
  );
};
