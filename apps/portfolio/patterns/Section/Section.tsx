import type { HomeSection } from '@portfolio-content/home';
import type { ReactNode } from 'react';


export type SectionProps = HomeSection & { children?: ReactNode };

// STUB: replaced by the shell build (home-shell, Section and SectionHeader).
export const Section = function Section({ children, id, title }: SectionProps) {
  return (
    <section aria-labelledby={id} className="full-bleed">
      <div>
        <h2 id={id}>{title}</h2>
        {children}
      </div>
    </section>
  );
};
