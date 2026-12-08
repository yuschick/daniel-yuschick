import type { LogoWallProps } from './LogoWall.types';

// STUB: replaced by the build (home-sections, LogoWall).
export const LogoWall = function LogoWall({ logos }: LogoWallProps) {
  return (
    <ul role="list">
      {logos.map((logo) => (
        <li key={logo.name}>{logo.name}</li>
      ))}
    </ul>
  );
};
