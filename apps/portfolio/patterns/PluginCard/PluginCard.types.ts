import type { StaticImageData } from 'next/image';

export interface Plugin {
  /** The plugin's name set as a logo. The heading repeats it, so it's decorative (`alt=""`). */
  cover: StaticImageData;
  description: string;
  /** The download count, as written: "169k+ weekly npm downloads". */
  downloads: string;
  /** The plugin's repository. */
  href: string;
  name: string;
}

export interface PluginCardProps {
  plugin: Plugin;
}
