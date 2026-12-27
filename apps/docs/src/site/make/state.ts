import { SHAPE_NAMES, darkNeutrals, lightNeutrals, type ShapeName, type SwatchName } from '@jcatterall/charlie';
import { useSyncExternalStore } from 'react';

import { SWATCH_NAMES } from '../swatchCss';

export const MAX_AREAS = 6;
export const LABEL_LENGTH = 20;

/** Corner radii for each look. An empty set keeps charlie's own. */
export const CORNERS = {
  tight: { sm: 8, md: 13, lg: 18, sheet: 22 },
  soft: null,
  round: { sm: 16, md: 26, lg: 36, sheet: 42 },
} as const;
export type Corners = keyof typeof CORNERS;

export type MadeArea = { id: number; label: string; swatch: SwatchName; shape: ShapeName };
/** `deal` counts the shuffles, so each one can set the shapes hopping again. */
export type Made = { areas: MadeArea[]; corners: Corners; deal: number };

let nextId = 1;
const area = (label: string, shape: ShapeName, swatch: SwatchName): MadeArea => ({ id: nextId++, label, shape, swatch });

const START: Made = {
  areas: [area('Watering', 'drop', 'milk'), area('Pruning', 'leaf', 'pea'), area('Sowing', 'pebble', 'marmalade')],
  corners: 'soft',
  deal: 0,
};

const IDEAS = ['Watering', 'Pruning', 'Sowing', 'Harvest', 'Compost', 'Repotting', 'Notes', 'Tasks'];

// --- Names ---

/** A name nobody can use for an area: `createTheme` refuses colour tokens and names ending in `Mark`; the rest live on every object. */
const taken = (key: string) => key in lightNeutrals || key in darkNeutrals || key.endsWith('Mark') || key in {};

/** "Window boxes" as `windowBoxes`. Letters with no plain form, and emoji, are left out. */
function keyFor(label: string): string {
  const words = label.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').split(/[^A-Za-z0-9]+/).filter(Boolean);
  const key = words.map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w === w.toUpperCase() ? w.toLowerCase() : w[0].toLowerCase() + w.slice(1))).join('');
  if (!key) return 'area';
  if (/^\d/.test(key)) return `area${key}`;
  return taken(key) ? `${key}Area` : key;
}

/** Each area's name in code, in order, with no two alike. */
export function keysFor(areas: readonly MadeArea[]): string[] {
  const used = new Set<string>();
  return areas.map(({ label }) => {
    const base = keyFor(label);
    let key = base;
    for (let n = 2; used.has(key); n++) key = `${base}${n}`;
    used.add(key);
    return key;
  });
}

export const nameOf = (a: MadeArea) => a.label.trim() || 'Unnamed';

// --- The link ---

const clean = (label: string) => Array.from(label.replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, (c) => (c === '\u200d' ? c : ''))).slice(0, LABEL_LENGTH).join('');

/** "a=milk.drop.Watering&a=pea.leaf.Pruning&corners=tight" */
export function toHash(made: Made): string {
  const q = new URLSearchParams(made.areas.map((a) => ['a', `${a.swatch}.${a.shape}.${a.label}`]));
  if (made.corners !== 'soft') q.set('corners', made.corners);
  return `#${q}`;
}

/** The theme a link holds, or null when any part of it is not one this page could have made. */
export function fromHash(hash: string): Made | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  const parts = q.getAll('a');
  const corners = q.get('corners') ?? 'soft';
  if (!parts.length || parts.length > MAX_AREAS || !Object.hasOwn(CORNERS, corners)) return null;
  const areas: MadeArea[] = [];
  for (const part of parts) {
    const [swatch, shape, ...label] = part.split('.');
    if (!(SWATCH_NAMES as string[]).includes(swatch) || !(SHAPE_NAMES as readonly string[]).includes(shape)) return null;
    areas.push(area(clean(label.join('.')), shape as ShapeName, swatch as SwatchName));
  }
  return { areas, corners: corners as Corners, deal: 0 };
}

// --- The store: the theme outlives a visit to another page, and the address always holds it ---

let made = START;
let written = '';
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function tell(next: Made) {
  made = next;
  listeners.forEach((l) => l());
}

function write() {
  written = toHash(made);
  history.replaceState(history.state, '', written);
}

export function change(next: Made) {
  tell(next);
  // Browsers limit how often an address may change, and typing would pass it.
  clearTimeout(timer);
  timer = setTimeout(write, 300);
}

function read() {
  if (location.hash === written) return;
  const next = fromHash(location.hash);
  if (!next) return;
  written = location.hash;
  tell(next);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  read();
  // Coming back from another page: the router sets the plain address after this, so the theme is put in it a moment later.
  if (made !== START) timer = setTimeout(write, 300);
  window.addEventListener('hashchange', read);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('hashchange', read);
    clearTimeout(timer);
  };
}

export const useMade = () => useSyncExternalStore(subscribe, () => made, () => START);

// --- Dealing ---

/** The swatches in order round the colour wheel. The three quiet ones sit outside it. */
const WHEEL: SwatchName[] = ['rose', 'coral', 'apricot', 'honey', 'marmalade', 'butter', 'lime', 'sage', 'pea', 'teal', 'mint', 'sky', 'milk', 'heather', 'lilac', 'orchid', 'berry', 'rhubarb'];
const QUIET: SwatchName[] = ['sand', 'slate', 'cloudy'];

const upTo = (n: number) => Math.floor(Math.random() * n);
function shuffled<T>(list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = upTo(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** New colours, evenly spread round the wheel so neighbours never look alike, and a different shape for each. */
export function dealt(from: Made): Made {
  const n = from.areas.length;
  const step = WHEEL.length / n;
  const start = upTo(WHEEL.length);
  const colours = Array.from({ length: n }, (_, i) => WHEEL[(start + Math.floor(i * step)) % WHEEL.length]);
  if (n > 2 && upTo(3) === 0) colours[upTo(n)] = QUIET[upTo(QUIET.length)];
  const swatches = shuffled(colours);
  const shapes = shuffled(SHAPE_NAMES);
  return { ...from, areas: from.areas.map((a, i) => ({ ...a, swatch: swatches[i], shape: shapes[i] })), deal: from.deal + 1 };
}

/** One more area, in a colour, shape and name the others have not used. */
export function added(from: Made): Made {
  const has = (key: 'label' | 'swatch' | 'shape', value: string) => from.areas.some((a) => a[key] === value);
  const label = IDEAS.find((idea) => !has('label', idea)) ?? 'New';
  const shape = SHAPE_NAMES.find((s) => !has('shape', s)) ?? 'pebble';
  // The free colour furthest round the wheel from those in use.
  const gap = (s: SwatchName) => Math.min(WHEEL.length, ...from.areas.map((a) => {
    const d = Math.abs(WHEEL.indexOf(a.swatch) - WHEEL.indexOf(s));
    return Math.min(d, WHEEL.length - d);
  }));
  const swatch = WHEEL.reduce((best, s) => (gap(s) > gap(best) ? s : best));
  return { ...from, areas: [...from.areas, area(label, shape, swatch)] };
}
