import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const cli = resolve(__dirname, '../../bin/charlie.mjs');
const version = JSON.parse(readFileSync(resolve(__dirname, '../../package.json'), 'utf8')).version;

function run(cwd: string, ...args: string[]) {
  const out = spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });
  return { code: out.status, text: out.stdout + out.stderr };
}

describe('npx charlie skill', () => {
  it('writes the skill stamped with this version, with every docs page as a reference', () => {
    const app = mkdtempSync(join(tmpdir(), 'charlie-skill-'));
    expect(run(app, 'skill').code).toBe(0);
    const skill = readFileSync(join(app, '.claude/skills/charlie-design/SKILL.md'), 'utf8');
    expect(skill).toMatch(/^---\nname: charlie-design\n/);
    expect(skill).toContain(`<!-- charlie-version: ${version} -->`);
    expect(skill).not.toContain('{{version}}');
    expect(existsSync(join(app, '.claude/skills/charlie-design/references/getting-started.md'))).toBe(true);
    expect(existsSync(join(app, '.claude/skills/charlie-design/references/components/buttons.md'))).toBe(true);
  });

  it('--check passes for this version and fails for a missing or older skill', () => {
    const app = mkdtempSync(join(tmpdir(), 'charlie-skill-'));
    expect(run(app, 'skill', '--check').code).toBe(1);
    run(app, 'skill');
    expect(run(app, 'skill', '--check').code).toBe(0);
    const file = join(app, '.claude/skills/charlie-design/SKILL.md');
    writeFileSync(file, readFileSync(file, 'utf8').replace(`charlie-version: ${version}`, 'charlie-version: 0.0.1'));
    const stale = run(app, 'skill', '--check');
    expect(stale.code).toBe(1);
    expect(stale.text).toContain('npx charlie skill');
  });

  it('every reference the skill names exists in the docs', () => {
    const skill = readFileSync(resolve(__dirname, '../../skill/SKILL.md'), 'utf8');
    for (const [, path] of skill.matchAll(/`references\/([\w/-]+\.md)`/g)) {
      expect(existsSync(resolve(__dirname, '../../docs', path!))).toBe(true);
    }
  });
});

describe('npx charlie marks', () => {
  it('draws a JSON file of shapes into three sizes, and explains a bad file', () => {
    const app = mkdtempSync(join(tmpdir(), 'charlie-marks-'));
    writeFileSync(join(app, 'shapes.json'), JSON.stringify({ blob: 'M8 24a16 16 0 1 0 32 0a16 16 0 1 0 -32 0z' }));
    expect(run(app, 'marks', 'shapes.json', '--out', 'out').code).toBe(0);
    for (const file of ['blob.png', 'blob@2x.png', 'blob@3x.png']) expect(existsSync(join(app, 'out', file))).toBe(true);
    const bad = run(app, 'marks', 'missing.json');
    expect(bad.code).toBe(1);
    expect(bad.text).toContain('could not read missing.json');
  });

  it('prints help in plain words', () => {
    expect(run(tmpdir(), '--help').text).toContain('npx charlie marks <shapes.json>');
  });
});
