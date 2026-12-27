import { darkNeutrals, lightNeutrals, type Scheme, type SwatchName } from '@jcatterall/charlie';
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

import { DEFAULT_TINT, SWATCH_NAMES } from './swatchCss';

export type Choice = Scheme | 'system';
type State = { choice: Choice; scheme: Scheme; tint: SwatchName };

/** What the static HTML was drawn with. The colours on screen come from CSS, so this only matters to code that reads the scheme. */
const SERVER: State = { choice: 'system', scheme: 'light', tint: DEFAULT_TINT };
const listeners = new Set<() => void>();
let state: State = SERVER;
let started = false;

const query = () => window.matchMedia('(prefers-color-scheme: dark)');
const resolve = (choice: Choice): Scheme => (choice === 'system' ? (query().matches ? 'dark' : 'light') : choice);
const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* private mode: the choice lasts for this visit */ } };

function load() {
  const saved = read('charlie-scheme');
  const choice: Choice = saved === 'light' || saved === 'dark' ? saved : 'system';
  const tint = read('charlie-tint') as SwatchName;
  state = { choice, scheme: resolve(choice), tint: SWATCH_NAMES.includes(tint) ? tint : DEFAULT_TINT };
}

function start() {
  if (started || typeof window === 'undefined') return;
  started = true;
  load();
  query().addEventListener('change', () => { if (state.choice === 'system') apply({ ...state, scheme: resolve('system') }); });
  // Another tab changed it.
  window.addEventListener('storage', (e) => {
    if (e.key !== 'charlie-scheme' && e.key !== 'charlie-tint') return;
    const before = state;
    load();
    const next = state;
    state = before;
    apply(next);
  });
}

function commit(next: State) {
  const root = document.documentElement;
  root.dataset.scheme = next.scheme;
  root.dataset.tint = next.tint;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', next.scheme === 'dark' ? darkNeutrals.bg : lightNeutrals.bg);
  state = next;
  listeners.forEach((l) => l());
}

/**
 * Changes the page's colours in one step. CSS transitions are off while it happens: left on, each element fades at its own
 * speed and the page flickers. With `from`, the new colours spread out from that point, unless motion is reduced.
 */
function apply(next: State, from?: { x: number; y: number }) {
  const root = document.documentElement;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = () => flushSync(() => commit(next));
  root.classList.add('switching');
  const done = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('switching')));
  if (!from || still || typeof document.startViewTransition !== 'function') {
    all();
    done();
    return;
  }
  root.style.setProperty('--reveal-x', `${from.x}px`);
  root.style.setProperty('--reveal-y', `${from.y}px`);
  root.style.setProperty('--reveal-r', `${Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y))}px`);
  root.classList.add('revealing');
  document.startViewTransition(all).finished.catch(() => {}).finally(() => { root.classList.remove('revealing'); done(); });
}

export function setChoice(choice: Choice, from?: { x: number; y: number }) {
  start();
  write('charlie-scheme', choice);
  const scheme = resolve(choice);
  apply({ ...state, choice, scheme }, scheme === state.scheme ? undefined : from);
}

export function setTint(tint: SwatchName, from?: { x: number; y: number }) {
  start();
  write('charlie-tint', tint);
  apply({ ...state, tint }, tint === state.tint ? undefined : from);
}

const subscribe = (listener: () => void) => {
  start();
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const snapshot = () => { start(); return state; };

/** The light or dark choice and the site's swatch. Shared by the whole site and kept between visits. */
export function useSite(): State {
  return useSyncExternalStore(subscribe, snapshot, () => SERVER);
}

/** The middle of the control that was pressed, for `setChoice` and `setTint`. */
export function centreOf(el: Element): { x: number; y: number } {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
