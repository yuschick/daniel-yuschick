import { homeSections } from '../content/home';
import { Section } from '../patterns';

export default function Home() {
  return homeSections.map((section) => (
    <Section key={section.id} {...section} />
  ));
}
