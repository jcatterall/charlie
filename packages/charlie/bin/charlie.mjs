#!/usr/bin/env node
// The charlie command line: draws shape masks, and installs the Claude skill into an app.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { writeShapes } from './marks.mjs';
import { SHAPES } from './shapes.mjs';

const here = dirname(fileURLToPath(import.meta.url));

const HELP = `charlie: tools for the Soft Blocks design system

Usage:
  npx charlie marks <shapes.json> [--out <folder>]
      Draws each shape in the JSON file as white-on-clear PNGs (name.png, name@2x.png, name@3x.png) that Mark tints.
      The file maps a shape name to an SVG path in a 48 by 48 box, a list of paths to join, or { "add": [...], "cut": [...] }.
      The folder defaults to assets/marks.

  npx charlie marks --builtin
      Redraws the package's own shapes into its src/assets/marks folder. For working on charlie itself.

  npx charlie skill [--dir <folder>]
      Writes the design system's Claude skill, and every docs page as its references, into
      .claude/skills/charlie-design (or <folder>), stamped with the installed charlie version. Run it again after upgrading.

  npx charlie skill --check [--dir <folder>]
      Exits with an error if the installed skill is missing or from another charlie version. For CI or a git hook.

  npx charlie --help
      Shows this message.
`;

function marks(args) {
  if (args.includes('--builtin')) {
    const out = resolve(here, '../src/assets/marks');
    for (const name of writeShapes(SHAPES, out)) console.log(`drew ${name}`);
    return 0;
  }
  const file = args.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('charlie marks: name a JSON file of shapes, for example: npx charlie marks shapes.json');
    return 1;
  }
  const outFlag = args.indexOf('--out');
  const out = resolve(outFlag >= 0 && args[outFlag + 1] ? args[outFlag + 1] : 'assets/marks');
  let defs;
  try {
    defs = JSON.parse(readFileSync(resolve(file), 'utf8'));
  } catch (e) {
    console.error(`charlie marks: could not read ${file}: ${e.message}`);
    return 1;
  }
  for (const name of writeShapes(defs, out)) console.log(`drew ${name} into ${out}`);
  return 0;
}

const SKILL_NAME = 'charlie-design';
/** The line in SKILL.md that says which charlie version it was written for. */
const VERSION_LINE = /<!-- charlie-version: (\S+) -->/;

function packageVersion() {
  return JSON.parse(readFileSync(resolve(here, '../package.json'), 'utf8')).version;
}

function markdownFiles(folder) {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) return markdownFiles(path);
    return name.endsWith('.md') ? [path] : [];
  });
}

function skill(args) {
  const dirFlag = args.indexOf('--dir');
  const target = resolve(dirFlag >= 0 && args[dirFlag + 1] ? args[dirFlag + 1] : join('.claude', 'skills', SKILL_NAME));
  const version = packageVersion();
  const skillFile = join(target, 'SKILL.md');

  if (args.includes('--check')) {
    if (!existsSync(skillFile)) {
      console.error(`charlie skill: no skill at ${relative(process.cwd(), skillFile)}. Run: npx charlie skill`);
      return 1;
    }
    const found = readFileSync(skillFile, 'utf8').match(VERSION_LINE)?.[1];
    if (found !== version) {
      console.error(`charlie skill: the skill is for charlie ${found ?? 'an unknown version'}, but ${version} is installed. Run: npx charlie skill`);
      return 1;
    }
    console.log(`charlie skill: up to date (${version})`);
    return 0;
  }

  const source = readFileSync(resolve(here, '../skill/SKILL.md'), 'utf8');
  // The stamp says which docs the skill matches, for `--check` and for a reader.
  const stamped = source.replaceAll('{{version}}', version);
  rmSync(join(target, 'references'), { recursive: true, force: true });
  mkdirSync(join(target, 'references'), { recursive: true });
  writeFileSync(skillFile, stamped);
  const docs = resolve(here, '../docs');
  const written = [];
  for (const file of markdownFiles(docs)) {
    const to = join(target, 'references', relative(docs, file));
    mkdirSync(dirname(to), { recursive: true });
    cpSync(file, to);
    written.push(relative(docs, file));
  }
  console.log(`charlie skill: wrote ${relative(process.cwd(), skillFile)} for charlie ${version}, with ${written.length} reference pages.`);
  console.log('Commit the folder so every session has it, and run this again after upgrading charlie.');
  return 0;
}

const [command, ...rest] = process.argv.slice(2);
let code = 0;
try {
  if (!command || command === '--help' || command === '-h' || command === 'help') console.log(HELP);
  else if (command === 'marks') code = marks(rest);
  else if (command === 'skill') code = skill(rest);
  else {
    console.error(`charlie: unknown command "${command}"\n`);
    console.log(HELP);
    code = 1;
  }
} catch (e) {
  console.error(e.message);
  code = 1;
}
process.exit(code);
