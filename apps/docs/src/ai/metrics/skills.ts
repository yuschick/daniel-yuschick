/** Each skill's command and its page under AI/Skills, in the sidebar's order. */
export const SKILL_PAGES = [
  { docsId: 'ai-skills-sync-tokens--documentation', skill: 'sync-tokens' },
  { docsId: 'ai-skills-sync-icons--documentation', skill: 'sync-icons' },
  { docsId: 'ai-skills-spec--documentation', skill: 'spec' },
  { docsId: 'ai-skills-implement--documentation', skill: 'implement' },
  { docsId: 'ai-skills-review--documentation', skill: 'review' },
  { docsId: 'ai-skills-pr--documentation', skill: 'pr' },
  { docsId: 'ai-skills-retro--documentation', skill: 'retro' },
  { docsId: 'ai-skills-tidy--documentation', skill: 'tidy' },
  { docsId: 'ai-skills-refresh--documentation', skill: 'refresh' },
  { docsId: 'ai-skills-patch--documentation', skill: 'patch' },
] as const satisfies readonly { docsId: string; skill: string }[];

/** `/implement` */
export function toCommand(skill: string) {
  return `/${skill}`;
}

export function findSkillPage(skill: string) {
  return SKILL_PAGES.find((page) => page.skill === skill);
}

/** The skills that ran, in the sidebar's order, then any it doesn't list. */
export function orderSkills(skills: Iterable<string>) {
  const present = new Set(skills);
  const listed: string[] = SKILL_PAGES.map((page) => page.skill).filter(
    (skill) => present.has(skill),
  );
  const unlisted = [...present].filter((skill) => !listed.includes(skill));
  return [...listed, ...unlisted.sort()];
}
