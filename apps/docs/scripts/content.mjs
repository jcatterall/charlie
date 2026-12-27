#!/usr/bin/env node
// Reads the package's Markdown docs and writes what the docs app renders, plus llms.txt files for AI agents.
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

import { SHAPES } from '../../../packages/charlie/bin/shapes.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const app = join(here, '..');
const source = join(app, '../../packages/charlie/docs');
const BASE = '/charlie';
const SITE = 'https://jamescatterall.dev/charlie';

/** The guides read before the components, and those read after, in reading order: the same order as the site's menu (src/site/nav.ts). */
const GUIDES_FIRST = [
  'getting-started', 'design-language', 'principles',
  'theming', 'colour', 'areas-and-shapes', 'tokens', 'layout', 'motion', 'wording', 'accessibility',
  'screen-patterns', 'forms', 'data-display', 'giving-feedback', 'empty-states',
];
const GUIDES_AFTER = ['widgets', 'linting-and-testing', 'ai-agents', 'migrating', 'upgrading', 'roadmap'];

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

/** A page's first sentence as plain words, for its card, its search row and its meta description. */
const plain = (md) => md.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '');

const list = pages.map(({ slug, title, section, body, description }) => ({ slug, title, section, description: plain(description), body }));
writeFileSync(join(app, 'src/content.generated.ts'),
  `// Written by scripts/content.mjs from packages/charlie/docs. Do not edit.\nexport type Page = { slug: string; title: string; section: 'Guides' | 'Components'; description: string; body: string };\nexport const pages: Page[] = ${JSON.stringify(list, null, 2)};\n`);

writeFileSync(join(app, 'src/site/shapes.generated.ts'),
  `// Written by scripts/content.mjs from packages/charlie/bin/shapes.mjs. Do not edit.\nexport const SHAPE_PATHS = ${JSON.stringify(Object.fromEntries(Object.entries(SHAPES).map(([name, d]) => [name, [d].flat().join('')])), null, 2)} as const;\n`);

/**
 * Each live example's own source, as someone would write it in one file: its imports, the small helpers it uses, then the component.
 * Read from the `examples` records in src/examples*.tsx.
 */
function exampleSources() {
  const out = {};
  for (const file of readdirSync(join(app, 'src')).filter((f) => /^examples.*\.tsx$/.test(f)).sort()) {
    const code = readFileSync(join(app, 'src', file), 'utf8');
    const tree = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const locals = new Map();
    const imports = new Map();
    const records = [];
    for (const node of tree.statements) {
      if (ts.isImportDeclaration(node)) {
        const from = node.moduleSpecifier.text;
        for (const el of node.importClause?.namedBindings?.elements ?? []) {
          const isType = el.isTypeOnly || node.importClause.isTypeOnly;
          imports.set(el.name.text, { from, text: `${isType ? 'type ' : ''}${el.getText(tree).replace(/^type\s+/, '')}` });
        }
      } else if (ts.isVariableStatement(node)) {
        for (const d of node.declarationList.declarations) {
          if (/^examples/.test(d.name.getText(tree)) && d.initializer && ts.isObjectLiteralExpression(d.initializer)) records.push(d.initializer);
          else locals.set(d.name.getText(tree), node);
        }
      } else if (node.name) locals.set(node.name.text, node);
    }
    const namesIn = (node) => {
      const names = new Set();
      const visit = (n) => {
        const label = n.parent && (n.parent.name === n) && (ts.isPropertyAssignment(n.parent) || ts.isPropertyAccessExpression(n.parent) || ts.isJsxAttribute(n.parent) || ts.isPropertySignature(n.parent));
        if (ts.isIdentifier(n) && !label) names.add(n.text);
        ts.forEachChild(n, visit);
      };
      visit(node);
      return names;
    };
    for (const p of records.flatMap((r) => r.properties)) {
      if (!ts.isPropertyAssignment(p)) continue;
      const kept = new Set();
      const used = new Set();
      const collect = (node) => {
        if (kept.has(node)) return;
        kept.add(node);
        for (const name of namesIn(node)) {
          if (imports.has(name)) used.add(name);
          if (locals.has(name)) collect(locals.get(name));
        }
      };
      const main = locals.get(p.initializer.getText(tree));
      if (!main) continue;
      collect(main);
      const byModule = new Map();
      for (const name of [...used].sort((a, b) => a.localeCompare(b))) {
        const { from, text } = imports.get(name);
        if (!from.startsWith('.')) byModule.set(from, [...(byModule.get(from) ?? []), text]);
      }
      const head = [...byModule].map(([from, names]) => {
        const line = `import { ${names.join(', ')} } from '${from}';`;
        return line.length <= 90 ? line : `import {\n${names.map((n) => `  ${n},`).join('\n')}\n} from '${from}';`;
      }).join('\n');
      const body = [...kept].filter((n) => n !== main).sort((a, b) => a.pos - b.pos).concat(main).map((n) => n.getText(tree));
      out[p.name.text] = [head, ...body].filter(Boolean).join('\n\n');
    }
  }
  return out;
}
const sources = exampleSources();
writeFileSync(join(app, 'src/site/sources.generated.ts'),
  `// Written by scripts/content.mjs from src/examples*.tsx. Do not edit.\nexport const sources: Record<string, string> = ${JSON.stringify(sources, null, 2)};\n`);
for (const p of pages) {
  for (const [, name] of p.body.matchAll(/<!--\s*example:\s*([\w-]+)\s*-->/g)) if (!sources[name]) console.warn(`docs: ${p.slug} asks for the example "${name}", which has no source.`);
}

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
