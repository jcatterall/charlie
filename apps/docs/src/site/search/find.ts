import { pages, type Page } from '../../content.generated';
import { slugger } from '../docs/slug';
import { components, scoreComponent, type Component } from '../gallery/components';
import { componentLook } from '../gallery/groups';
import { lookOf, order, type Look } from '../nav';

export type Hit = {
  key: string; to: string; slug: string; anchor?: string; title: string; line: string; look: Look; score: number;
  /** The page a heading is on. */
  on?: string;
};
export type HitGroup = { title: string; hits: Hit[] };
type Part = { page: Page; anchor?: string; title: string; text: string };

/** What people call a page when they do not know its name. */
const PAGE_WORDS: Record<string, string> = {
  'getting-started': 'install setup quick start begin npm expo',
  theming: 'theme brand customise customize fonts createTheme provider',
  colour: 'color palette swatches contrast roles',
  tokens: 'variables spacing radius shadows type scale colours',
  motion: 'animation transition spring reduce motion',
  accessibility: 'a11y wcag screen reader voiceover talkback contrast keyboard',
  wording: 'copy content writing voice tone microcopy',
  'screen-patterns': 'templates examples recipes login dashboard',
  layout: 'spacing density grid responsive',
  forms: 'validation inputs save',
  'data-display': 'charts figures numbers',
  'linting-and-testing': 'eslint jest tests lint',
  'ai-agents': 'claude cursor copilot llm skill mcp',
  migrating: 'migration upgrade move existing',
  upgrading: 'update version changelog breaking changes',
  widgets: 'home screen ios android lock screen',
  'components-notes': 'editor rich text writing',
};

const plain = (md: string) => md.replace(/<!--.*?-->/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '');

let parts: Part[] | undefined;

/** Every heading and the words under it, read from the pages the first time someone searches. */
function readPages(): Part[] {
  if (parts) return parts;
  parts = [];
  for (const page of pages) {
    const id = slugger();
    let part: Part | undefined;
    let fenced = false;
    for (const raw of page.body.split('\n')) {
      if (raw.startsWith('```')) { fenced = !fenced; continue; }
      const heading = fenced ? null : raw.match(/^(#{1,6})\s+(.+)$/);
      if (heading) {
        const title = plain(heading[2]).trim();
        const anchor = id(title);
        // "Props" is on most pages: its words belong to the part above it.
        if (title === 'Props') continue;
        part = { page, anchor: heading[1].length > 1 ? anchor : undefined, title, text: '' };
        parts.push(part);
      } else if (part && !fenced && raw.trim() && !/^\|[\s|:-]+$/.test(raw)) {
        part.text += `${plain(raw).replace(/^\s*(?:[-*>]|\d+\.)\s+/, '').replace(/\s*\|\s*/g, ' ').trim()} `;
      }
    }
  }
  return parts;
}

const wordsIn = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}]+/u);

/** 100 for the same words, 80 for the same start, 60 when each word typed starts one of its words, and 0 otherwise. */
function scoreTitle(title: string, query: string): number {
  const t = title.toLowerCase();
  if (t === query) return 100;
  if (t.startsWith(query)) return 80;
  const has = wordsIn(title);
  return wordsIn(query).every((w) => !w || has.some((h) => h.startsWith(w))) ? 60 : 0;
}

/** The words around the first match, cut between words. */
function around(text: string, at: number): string {
  const from = at < 40 ? 0 : text.indexOf(' ', at - 34) + 1;
  const words = text.slice(from, from + 120);
  const end = from + 120 < text.length ? `${words.slice(0, words.lastIndexOf(' '))}…` : words;
  return `${from ? '…' : ''}${end.trim()}`;
}

const best = (hits: Hit[], most: number) => hits.filter((h) => h.score > 0).sort((a, b) => b.score - a.score).slice(0, most);

export const componentHit = (c: Component, score = 0): Hit => ({ key: `c-${c.name}`, to: `/${c.slug}#${c.anchor}`, slug: c.slug, anchor: c.anchor, title: c.name, line: c.line, look: componentLook(c.name), score });
export const pageHit = (page: Page, score = 0): Hit => ({ key: `p-${page.slug}`, to: `/${page.slug}`, slug: page.slug, title: page.title, line: page.description, look: lookOf(page.slug), score });

const OWN: (Hit & { words: string })[] = [
  { key: 'own-components', to: '/components', slug: 'components', title: 'All components', line: 'Every component as a picture', look: lookOf('components'), score: 0, words: 'gallery browse catalogue list' },
  { key: 'own-make', to: '/make', slug: 'make', title: 'Make a theme', line: 'Pick colours and shapes for your own app', look: lookOf('make'), score: 0, words: 'theme builder generator playground create brand' },
];
export const ownHit = (slug: string): Hit => OWN.find((o) => o.slug === slug)!;

export function find(typed: string): HitGroup[] {
  const query = typed.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!query) return [];
  const known = best(components.map((c) => componentHit(c, scoreComponent(c, query))), 8);
  const named = best([
    ...OWN.map((o) => ({ ...o, score: scoreTitle(o.title, query) || (scoreTitle(o.words, query) && 62) })),
    ...pages.map((p) => pageHit(p, scoreTitle(p.title, query) || (scoreTitle(PAGE_WORDS[p.slug] ?? '', query) && 62) || (query.length > 2 && scoreTitle(p.description, query) ? 15 : 0))),
  ], 5);

  const taken = new Set([...known, ...named].map((h) => h.to));
  const inside: Hit[] = [];
  for (const part of readPages()) {
    const to = `/${part.page.slug}${part.anchor ? `#${part.anchor}` : ''}`;
    if (taken.has(to)) continue;
    const at = query.length > 2 ? part.text.toLowerCase().search(new RegExp(`(?<![\\p{L}\\p{N}])${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'u')) : -1;
    const score = (part.anchor && scoreTitle(part.title, query) * 0.7) || (at >= 0 ? 12 : 0);
    if (!score) continue;
    inside.push({ key: `h-${to}`, to, slug: part.page.slug, anchor: part.anchor, title: part.title, on: part.anchor ? part.page.title : undefined, line: around(part.text, Math.max(0, at)), look: lookOf(part.page.slug), score: score - order.indexOf(part.page.slug) / 100 });
  }

  return [
    { title: 'Components', hits: known },
    { title: 'Pages', hits: named },
    { title: 'Inside the pages', hits: best(inside, 7) },
  ].filter((g) => g.hits.length).sort((a, b) => b.hits[0].score - a.hits[0].score);
}

/** How many letters have to change to make one word the other. */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** The components spelled most like what was typed, for a slip such as "buton". */
export function nearly(typed: string): Hit[] {
  const query = typed.trim().toLowerCase().replace(/\s+/g, '');
  if (query.length < 3) return [];
  return components.map((c) => ({ c, off: Math.min(...[c.name, ...c.words.split(' ')].map((w) => distance(query, w.toLowerCase()))) }))
    .filter(({ off }) => off <= (query.length > 6 ? 2 : 1)).sort((a, b) => a.off - b.off).slice(0, 3).map(({ c }) => componentHit(c));
}
