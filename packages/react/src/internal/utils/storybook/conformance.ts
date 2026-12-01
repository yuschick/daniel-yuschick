import { getBrowserCommands } from './browserCommands';
import { readStyle } from './readStyle';

const TOKEN_REFERENCE = /--dy-[a-z0-9-]+/g;

/** The Figma `state` axis as it applies to a rendered element. */
const FORCED_PSEUDO_CLASSES: Record<string, string[]> = {
  active: ['active'],
  focus: ['focus-visible'],
  hover: ['hover'],
};

interface ConformanceFact {
  dependsOn?: string[];
  field: string;
  value?: string;
  // `undefined` because a facts file imported as JSON unions every fact's keys.
  values?: Record<string, string | undefined>;
}

export interface ConformanceFacts {
  axes: string[];
  properties: Record<string, { defaultValue: unknown }>;
  summarized: { facts: ConformanceFact[]; path: string }[];
}

export interface ConformanceLayer {
  /**
   * The variant axes this layer is visible in, when it isn't the defaults, such
   * as `{ lockup: 'full' }` for a layer only one lockup renders. A fact on this
   * layer that names a different value for a pinned axis is an error.
   */
  axes?: Record<string, string>;
  /** Figma field to the logical CSS property that must carry its token. */
  fields: Record<string, string>;
  /** Fields with no CSS to check. Each one must cite the Decision behind it. */
  ignored?: string[];
  /** The CSS value a Figma `none` becomes, by field. */
  none?: Record<string, string>;
  /** A CSS selector, relative to the rendered variant, or `root` for the variant itself. */
  part: string;
  /** The Figma state this layer is visible in, when it isn't the default. */
  state?: string;
}

export type ConformanceLayers = Record<string, ConformanceLayer>;

/** How a frame's facts map to CSS, the starting point for any component's root layer. */
export const CONFORMANCE_BOX_FIELDS = {
  fill: 'background-color',
  paddingBottom: 'padding-block-end',
  paddingLeft: 'padding-inline-start',
  paddingRight: 'padding-inline-end',
  paddingTop: 'padding-block-start',
  radius: 'border-start-start-radius',
  stroke: 'border-block-start-color',
  strokeWidth: 'border-block-start-width',
};

/** What a frame's `none` facts become, because CSS-08 keeps a transparent border. */
export const CONFORMANCE_BOX_NONE = {
  fill: 'transparent',
  stroke: 'transparent',
  strokeWidth: 'var(--dy-border-width-default)',
};

/** How a text layer's facts map to CSS. */
export const CONFORMANCE_TEXT_FIELDS = {
  fill: 'color',
  fontFamily: 'font-family',
  fontSize: 'font-size',
  fontStyle: 'font-weight',
};

export interface ConformanceCase {
  axes: Record<string, string>;
  cssProperty: string;
  expected: string;
  label: string;
  part: string;
}

export interface DeriveConformanceCasesOptions {
  facts: ConformanceFacts;
  layers: ConformanceLayers;
}

function toCssValue(value: string): string {
  return value.startsWith('token:')
    ? `var(--${value.slice('token:'.length).replaceAll('/', '-')})`
    : value;
}

/**
 * The cases a Conformance story checks, or why they couldn't be derived. The
 * error is thrown only when the cases are used, so a re-spec that changes the
 * facts fails the Conformance story, not every story in the file.
 */
export interface ConformanceCases {
  cases: ConformanceCase[];
  error: Error | null;
}

/**
 * Turns Figma facts into the rendered styles a component must have. Any layer
 * or field it wasn't told about is an error, so a new Figma fact can't go
 * unchecked without someone deciding that it should. The error waits in the
 * result until `getConformanceVariants` or `checkConformance` reads it.
 *
 * @param options - The facts payload and how its layers map to the DOM.
 * @returns One case per fact and variant, or the error that stopped them.
 */
export function deriveConformanceCases(
  options: DeriveConformanceCasesOptions,
): ConformanceCases {
  try {
    return { cases: collectConformanceCases(options), error: null };
  } catch (unknownError) {
    return {
      cases: [],
      error:
        unknownError instanceof Error
          ? unknownError
          : new Error(String(unknownError)),
    };
  }
}

/** The cases, or the error `deriveConformanceCases` held back. */
function readConformanceCases({
  cases,
  error,
}: ConformanceCases): ConformanceCase[] {
  if (error) {
    throw error;
  }
  return cases;
}

function collectConformanceCases({
  facts,
  layers,
}: DeriveConformanceCasesOptions): ConformanceCase[] {
  const defaultAxes = Object.fromEntries(
    facts.axes.map((axis) => [
      axis,
      String(facts.properties[axis]?.defaultValue),
    ]),
  );

  return facts.summarized.flatMap(({ path, facts: layerFacts }) => {
    const layer = layers[path];
    if (!layer) {
      throw new Error(`No conformance mapping for the Figma layer ${path}.`);
    }
    const pinnedAxes = layer.axes ?? {};
    for (const axis of Object.keys(pinnedAxes)) {
      if (!facts.axes.includes(axis)) {
        throw new Error(
          `${path} pins the axis ${axis}, which the facts don't have.`,
        );
      }
    }

    return layerFacts.flatMap((fact) => {
      if (layer.ignored?.includes(fact.field)) {
        return [];
      }
      const cssProperty = layer.fields[fact.field];
      if (!cssProperty) {
        throw new Error(`No conformance mapping for ${path} ${fact.field}.`);
      }

      const variants: [Record<string, string>, string][] =
        fact.value === undefined
          ? Object.entries(fact.values ?? {}).flatMap(
              ([key, value]): [Record<string, string>, string][] => {
                if (value === undefined) {
                  return [];
                }
                const axisValues = key.split('|');
                const axes = Object.fromEntries(
                  (fact.dependsOn ?? []).map((axis, index) => [
                    axis,
                    axisValues[index] ?? '',
                  ]),
                );
                return [[axes, value]];
              },
            )
          : [[{}, fact.value]];

      return variants.map(([axes, value]) => {
        for (const [axis, pinnedValue] of Object.entries(pinnedAxes)) {
          if (axis in axes && axes[axis] !== pinnedValue) {
            throw new Error(
              `${path} ${fact.field} holds a value for ${axis} ${String(axes[axis])}, but the layer is pinned to ${pinnedValue}.`,
            );
          }
        }
        const resolvedAxes = {
          ...defaultAxes,
          ...(layer.state ? { state: layer.state } : {}),
          ...pinnedAxes,
          ...axes,
        };
        const expected =
          value === 'none' ? layer.none?.[fact.field] : toCssValue(value);
        if (expected === undefined) {
          throw new Error(`No "none" value for ${path} ${fact.field}.`);
        }
        return {
          axes: resolvedAxes,
          cssProperty,
          expected,
          label: `${path} ${fact.field} [${Object.values(resolvedAxes).join(' / ')}]`,
          part: layer.part,
        };
      });
    });
  });
}

/**
 * @param axes - A variant's value on each Figma axis.
 * @returns The key a rendered variant must carry as `data-conformance`.
 */
export function getConformanceKey(axes: Record<string, string>): string {
  return Object.keys(axes)
    .sort()
    .map((axis) => axes[axis])
    .join('|');
}

/**
 * @param conformanceCases - The result of `deriveConformanceCases`.
 * @returns Each distinct variant that has to be rendered.
 */
export function getConformanceVariants(
  conformanceCases: ConformanceCases,
): Record<string, string>[] {
  const variants = new Map(
    readConformanceCases(conformanceCases).map(({ axes }) => [
      getConformanceKey(axes),
      axes,
    ]),
  );
  return [...variants.values()];
}

export interface GetConformanceAxisOptions<Option extends string> {
  axes: Record<string, string>;
  name: string;
  options: readonly Option[];
}

/**
 * Reads one axis of a variant as the prop value it maps to, so a story needs no cast.
 *
 * @param options - The variant's axes, the axis to read, and the values it may hold.
 * @returns The axis value.
 */
export function getConformanceAxis<Option extends string>({
  axes,
  name,
  options,
}: GetConformanceAxisOptions<Option>): Option {
  const option = options.find((candidate) => candidate === axes[name]);
  if (option === undefined) {
    throw new Error(
      `The Figma axis ${name} holds ${String(axes[name])}, not one of ${options.join(', ')}.`,
    );
  }
  return option;
}

/** Resolves a value the way the browser would for the same property. */
function resolveExpected(
  probe: HTMLElement,
  cssProperty: string,
  expected: string,
): string {
  probe.style.setProperty(cssProperty, expected);
  const resolved = readStyle({ cssProperty, element: probe });
  probe.style.removeProperty(cssProperty);
  return resolved;
}

export interface CheckConformanceOptions {
  canvasElement: HTMLElement;
  cases: ConformanceCases;
}

/**
 * Compares rendered styles with the Figma facts, in a real browser and through
 * the real cascade. Motion is turned off so no value is read mid-transition.
 *
 * @param options - The rendered canvas and the cases to check.
 * @returns A description of each mismatch, or `null` in the Storybook UI, which has no browser commands.
 */
export async function checkConformance({
  canvasElement,
  cases,
}: CheckConformanceOptions): Promise<string[] | null> {
  const derivedCases = readConformanceCases(cases);
  const commands = getBrowserCommands();
  if (!commands) {
    return null;
  }

  const failures: string[] = [];
  const rootStyle = getComputedStyle(document.documentElement);
  const probe = document.createElement('div');
  // Widths compute to 0 while a line style is `none`.
  probe.style.borderStyle = 'solid';
  probe.style.outlineStyle = 'solid';
  canvasElement.append(probe);

  await commands.emulateMedia({ reducedMotion: 'reduce' });
  try {
    for (const axes of getConformanceVariants(cases)) {
      const key = getConformanceKey(axes);
      const selector = `[data-conformance="${key}"]`;
      const variant = canvasElement.querySelector(selector);
      if (!variant) {
        failures.push(`The variant ${key} wasn't rendered.`);
        continue;
      }

      const pseudoClasses = FORCED_PSEUDO_CLASSES[axes.state ?? ''] ?? [];
      await commands.forcePseudoState(selector, pseudoClasses);

      for (const testCase of derivedCases) {
        if (getConformanceKey(testCase.axes) !== key) {
          continue;
        }
        const element =
          testCase.part === 'root'
            ? variant
            : variant.querySelector(testCase.part);
        if (!element) {
          failures.push(`${testCase.label}: ${testCase.part} is missing.`);
          continue;
        }
        for (const token of testCase.expected.match(TOKEN_REFERENCE) ?? []) {
          if (rootStyle.getPropertyValue(token) === '') {
            failures.push(`${testCase.label}: ${token} has no value.`);
          }
        }
        const actual = readStyle({
          cssProperty: testCase.cssProperty,
          element,
        });
        const expected = resolveExpected(
          probe,
          testCase.cssProperty,
          testCase.expected,
        );
        if (actual !== expected) {
          failures.push(
            `${testCase.label}: ${testCase.cssProperty} is ${actual}, expected ${testCase.expected} (${expected}).`,
          );
        }
      }

      await commands.forcePseudoState(selector, []);
    }
  } finally {
    await commands.emulateMedia({ reducedMotion: null });
    probe.remove();
  }

  return failures;
}
