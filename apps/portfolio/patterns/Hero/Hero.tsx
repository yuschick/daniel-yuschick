import type { HeroProps } from './Hero.types';

// STUB: replaced by the build (home-sections, Hero).
export const Hero = function Hero({ hero }: HeroProps) {
  return (
    <div>
      <h1>{hero.name}</h1>
    </div>
  );
};
