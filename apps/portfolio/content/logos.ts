import axeConLogo from '@portfolio-assets/logos/axe-con.png';
import codebarLogo from '@portfolio-assets/logos/codebar.svg';
import convergeLogo from '@portfolio-assets/logos/converge.svg';
import cssTricksLogo from '@portfolio-assets/logos/css-tricks.svg';
import hiveHelsinkiLogo from '@portfolio-assets/logos/hive-helsinki.svg';
import intoDesignSystemsLogo from '@portfolio-assets/logos/into-design-systems.png';
import logRocketLogo from '@portfolio-assets/logos/logrocket.svg';
import ndcConferencesLogo from '@portfolio-assets/logos/ndc-conferences.png';
import opPohjolaLogo from '@portfolio-assets/logos/op-pohjola.svg';
import postiLogo from '@portfolio-assets/logos/posti.svg';
import smashingMagazineLogo from '@portfolio-assets/logos/smashing-magazine.svg';
import tediLogo from '@portfolio-assets/logos/tedi.svg';
import zeroheightLogo from '@portfolio-assets/logos/zeroheight.svg';
import type { BrandLogo } from '@portfolio-patterns/LogoWall/LogoWall.types';

/**
 * Every organization's logo, once. Each wall picks the ones it shows, so a
 * logo can be on one and not another (writing D15).
 */
export const logos = {
  axeCon: { name: 'axe-con', src: axeConLogo },
  codebar: { name: 'codebar', src: codebarLogo },
  converge: { name: 'Converge', src: convergeLogo },
  cssTricks: { name: 'CSS-Tricks', src: cssTricksLogo },
  hiveHelsinki: { name: 'Hive Helsinki', src: hiveHelsinkiLogo },
  intoDesignSystems: {
    name: 'Into Design Systems',
    src: intoDesignSystemsLogo,
  },
  logRocket: { name: 'LogRocket', src: logRocketLogo },
  ndcConferences: { name: 'NDC Conferences', src: ndcConferencesLogo },
  opPohjola: { name: 'OP Pohjola', src: opPohjolaLogo },
  posti: { name: 'Posti', src: postiLogo },
  smashingMagazine: { name: 'Smashing Magazine', src: smashingMagazineLogo },
  tedi: { name: 'TEDI', src: tediLogo },
  zeroheight: { name: 'zeroheight', src: zeroheightLogo },
} satisfies Record<string, BrandLogo>;
