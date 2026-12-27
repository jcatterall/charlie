import type { ShapeName, SwatchName } from '@jcatterall/charlie';

import { pages, type Page } from '../content.generated';

export type Look = { tint: SwatchName; shape: ShapeName };
export type NavGroup = Look & { title: string; slugs: string[] };

/** Every page, in reading order. A page left out of the lists still shows, at the end of its section. */
const GROUPS: NavGroup[] = [
  { title: 'Start here', tint: 'milk', shape: 'drop', slugs: ['getting-started', 'design-language', 'principles'] },
  { title: 'Foundations', tint: 'marmalade', shape: 'scallop', slugs: ['theming', 'colour', 'areas-and-shapes', 'tokens', 'layout', 'motion', 'wording', 'accessibility'] },
  { title: 'Patterns', tint: 'rhubarb', shape: 'arch', slugs: ['screen-patterns', 'forms', 'data-display', 'giving-feedback', 'empty-states'] },
  { title: 'Components', tint: 'pea', shape: 'leaf', slugs: pages.filter((p) => p.section === 'Components').map((p) => p.slug) },
  { title: 'Build and ship', tint: 'heather', shape: 'squircle', slugs: ['widgets', 'linting-and-testing', 'ai-agents', 'migrating', 'upgrading', 'roadmap'] },
];

const known = new Set(GROUPS.flatMap((g) => g.slugs));
GROUPS[GROUPS.length - 1].slugs.push(...pages.filter((p) => !known.has(p.slug)).map((p) => p.slug));

export const bySlug: ReadonlyMap<string, Page> = new Map(pages.map((p) => [p.slug, p]));
export const groups: NavGroup[] = GROUPS.map((g) => ({ ...g, slugs: g.slugs.filter((s) => bySlug.has(s)) }));
/** Slugs in reading order, for the previous and next links. */
export const order: string[] = groups.flatMap((g) => g.slugs);

export const groupOf = (slug: string): NavGroup => groups.find((g) => g.slugs.includes(slug)) ?? groups[0];

/** The jobs components do. A component wears its job's look wherever it is named. */
export const JOBS = {
  do: { tint: 'coral', shape: 'capsule' },
  choose: { tint: 'butter', shape: 'arch' },
  fill: { tint: 'pea', shape: 'leaf' },
  list: { tint: 'sky', shape: 'drop' },
  glance: { tint: 'lilac', shape: 'moon' },
  figures: { tint: 'marmalade', shape: 'scallop' },
  tell: { tint: 'mint', shape: 'pebble' },
  lay: { tint: 'rhubarb', shape: 'squircle' },
} as const satisfies Record<string, Look>;

/** One look for each destination. A component page wears the job most of its components do. */
const LOOKS: Record<string, Look> = {
  // The home page's three doors wear these too.
  components: { tint: 'pea', shape: 'leaf' },
  make: { tint: 'rhubarb', shape: 'scallop' },
  'getting-started': { tint: 'milk', shape: 'drop' },

  'design-language': { tint: 'heather', shape: 'moon' },
  principles: { tint: 'apricot', shape: 'arch' },
  theming: { tint: 'orchid', shape: 'scallop' },
  colour: { tint: 'butter', shape: 'pebble' },
  'areas-and-shapes': { tint: 'lime', shape: 'leaf' },
  tokens: { tint: 'milk', shape: 'squircle' },
  layout: { tint: 'mint', shape: 'arch' },
  motion: { tint: 'coral', shape: 'moon' },
  wording: { tint: 'lilac', shape: 'capsule' },
  accessibility: { tint: 'sky', shape: 'scallop' },
  'screen-patterns': { tint: 'marmalade', shape: 'squircle' },
  forms: { tint: 'heather', shape: 'leaf' },
  'data-display': { tint: 'lime', shape: 'capsule' },
  'giving-feedback': { tint: 'rhubarb', shape: 'pebble' },
  'empty-states': { tint: 'apricot', shape: 'moon' },
  widgets: { tint: 'orchid', shape: 'arch' },
  'linting-and-testing': { tint: 'mint', shape: 'capsule' },
  'ai-agents': { tint: 'butter', shape: 'scallop' },
  migrating: { tint: 'lilac', shape: 'drop' },
  upgrading: { tint: 'lime', shape: 'pebble' },
  roadmap: { tint: 'milk', shape: 'moon' },

  'components-blocks-and-marks': JOBS.glance,
  'components-buttons': JOBS.do,
  'components-choices': JOBS.choose,
  'components-feedback': JOBS.tell,
  'components-figures-and-charts': JOBS.figures,
  'components-grid': JOBS.glance,
  'components-inputs': JOBS.fill,
  'components-lists': JOBS.list,
  'components-notes': JOBS.fill,
  'components-pages-and-sheets': JOBS.lay,
  'components-patterns': JOBS.figures,
  'components-people-and-days': JOBS.list,
  'components-text-and-layout': JOBS.lay,
  'components-timeline': JOBS.list,
};

/** The colour and shape a page wears everywhere it is named: its header, the menus, search and links to it. */
export const lookOf = (slug: string): Look => LOOKS[slug] ?? groupOf(slug);

export function neighbours(slug: string): { previous?: Page; next?: Page } {
  const i = order.indexOf(slug);
  return { previous: i > 0 ? bySlug.get(order[i - 1]) : undefined, next: i >= 0 && i < order.length - 1 ? bySlug.get(order[i + 1]) : undefined };
}
