#!/usr/bin/env node
// Reads the package's Markdown docs and writes what the docs app renders, plus llms.txt files for AI agents.
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const app = join(here, '..');
const source = join(app, '../../packages/charlie/docs');
const BASE = '/charlie';
const SITE = 'https://jamescatterall.dev/charlie';

const GUIDES_FIRST = ['getting-started', 'design-language', 'principles', 'theming', 'areas-and-shapes', 'tokens'];
const GUIDES_AFTER = ['wording', 'layout', 'colour', 'motion', 'giving-feedback', 'data-display', 'forms', 'empty-states', 'accessibility', 'screen-patterns', 'linting-and-testing', 'ai-agents', 'migrating', 'roadmap'];

function walk(dir) {
  let out = [];
  let entries = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out = out.concat(walk(path));
    else if (name.endsWith('.md')) out.push(path);
  }
  return out;
}

const pages = walk(source).map((path) => {
  const rel = relative(source, path).replace(/\\/g, '/').replace(/\.md$/, '');
  const body = readFileSync(path, 'utf8');
  const title = (body.match(/^#\s+(.+)$/m) || [])[1]?.trim() ?? rel;
  const component = rel.startsWith('components/');
  const name = component ? rel.slice('components/'.length) : rel;
  const description = body.split('\n').find((l) => l.trim() && !l.startsWith('#') && !l.startsWith('<!--'))?.trim() ?? '';
  return { slug: component ? `components-${name}` : rel.replace(/\//g, '-'), name, title, section: component ? 'Components' : 'Guides', body, description };
});

function rank(p) {
  if (p.section === 'Components') return [1, p.name];
  const first = GUIDES_FIRST.indexOf(p.name);
  if (first >= 0) return [0, String(first).padStart(3, '0')];
  const after = GUIDES_AFTER.indexOf(p.name);
  if (after >= 0) return [2, String(after).padStart(3, '0')];
  return [3, p.name];
}
pages.sort((a, b) => {
  const [ra, na] = rank(a);
  const [rb, nb] = rank(b);
  return ra - rb || na.localeCompare(nb);
});

const list = pages.map(({ slug, title, section, body }) => ({ slug, title, section, body }));
writeFileSync(join(app, 'src/content.generated.ts'),
  `// Written by scripts/content.mjs from packages/charlie/docs. Do not edit.\nexport type Page = { slug: string; title: string; section: 'Guides' | 'Components'; body: string };\nexport const pages: Page[] = ${JSON.stringify(list, null, 2)};\n`);

const raw = join(app, 'public/docs');
rmSync(raw, { recursive: true, force: true });
mkdirSync(raw, { recursive: true });
for (const p of pages) writeFileSync(join(raw, `${p.slug}.md`), p.body);

const llms = [
  '# Charlie',
  '',
  '> Soft Blocks: a themeable, accessible React Native design system for Expo apps. Install `@jcatterall/charlie`.',
  '',
  ...['Guides', 'Components'].flatMap((section) => [
    `## ${section}`,
    '',
    ...pages.filter((p) => p.section === section).map((p) => `- [${p.title}](${SITE}/docs/${p.slug}.md)${p.description ? `: ${p.description}` : ''}`),
    '',
  ]),
].join('\n');
writeFileSync(join(app, 'public/llms.txt'), llms);
writeFileSync(join(app, 'public/llms-full.txt'), pages.map((p) => p.body.trim()).join('\n\n---\n\n') + '\n');

console.log(`docs: ${pages.length} pages (base ${BASE})`);
