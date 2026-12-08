import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

/**
 * The shape tools are plain Node ES modules (the CLI ships them as .mjs), which Jest here does not load, so the checks run
 * in a Node child process and report back as JSON.
 */
const bin = resolve(__dirname, '../../bin');

function inNode<T>(body: string): T {
  const script = `
    import * as marks from ${JSON.stringify(`${bin}/marks.mjs`)};
    import { SHAPES } from ${JSON.stringify(`${bin}/shapes.mjs`)};
    const result = await (async () => { ${body} })();
    process.stdout.write(JSON.stringify(result));
  `;
  return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
}

const alphaAt = `(px, size, x, y) => px[(y * size + x) * 4 + 3]`;

describe('the path parser', () => {
  it('reads moves, lines, H, V and Z as one closed polygon per subpath', () => {
    const polys = inNode<number[][][]>(`return marks.parsePath('M0 0 H10 V10 L0 10 Z M20 20 l5 0 v5 z');`);
    expect(polys).toEqual([[[0, 0], [10, 0], [10, 10], [0, 10]], [[20, 20], [25, 20], [25, 25]]]);
  });

  it('flattens a half-circle arc through the point opposite its chord', () => {
    const polys = inNode<number[][][]>(`return marks.parsePath('M0 24 A24 24 0 0 1 48 24 Z');`);
    const points = polys[0]!;
    const end = points[points.length - 1]!;
    expect(end[0]).toBeCloseTo(48);
    expect(end[1]).toBeCloseTo(24);
    // Sweeping clockwise from the left end on screen passes over the top of the circle, at y = 0.
    expect(Math.min(...points.map(([, y]) => y!))).toBeCloseTo(0, 1);
  });

  it('reads arc flags written run together', () => {
    const [a, b] = inNode<number[][][][]>(`return [marks.parsePath('M0 24 A24 24 0 0 1 48 24 Z'), marks.parsePath('M0 24A24 24 0 0148 24Z')];`);
    expect(b).toEqual(a);
  });

  it('reads relative curves and their smooth continuations', () => {
    const polys = inNode<number[][][]>(`return marks.parsePath('M8 29c0-11 7-20 17-20s16 8 16 18-8 14-18 14S8 37 8 29z');`);
    expect(polys).toHaveLength(1);
    expect(polys[0]!.length).toBeGreaterThan(100);
  });

  it('rejects a path that does not start with a move', () => {
    expect(() => inNode(`return marks.parsePath('10 10 L 20 20');`)).toThrow();
  });
});

describe('the built-in shapes', () => {
  const report = inNode<Record<string, { filled: number; border: number }>>(`
    const at = ${alphaAt};
    const size = 128;
    return Object.fromEntries(Object.entries(SHAPES).map(([name, def]) => {
      const px = marks.drawShape(def, size);
      let filled = 0, border = 0;
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const a = at(px, size, x, y);
        if (a > 0) filled++;
        if ((x === 0 || y === 0 || x === size - 1 || y === size - 1) && a > 0) border++;
      }
      return [name, { filled, border }];
    }));
  `);

  it('are the package\'s eight shapes, with no app-specific ones', () => {
    expect(Object.keys(report).sort()).toEqual(['arch', 'capsule', 'drop', 'leaf', 'moon', 'pebble', 'scallop', 'squircle']);
  });

  it.each(Object.keys(report))('%s draws something, and stays clear of the edge of its box', (name) => {
    expect(report[name]!.filled).toBeGreaterThan(128 * 128 * 0.15);
    expect(report[name]!.border).toBe(0);
  });
});

describe('drawing', () => {
  it('cuts a hole where a cut layer covers the shape', () => {
    const { solid, holed } = inNode<{ solid: number; holed: number }>(`
      const at = ${alphaAt};
      const square = 'M8 8H40V40H8Z';
      const size = 48;
      return {
        solid: at(marks.drawShape({ add: [square] }, size), size, 24, 24),
        holed: at(marks.drawShape({ add: [square], cut: ['M18 18H30V30H18Z'] }, size), size, 24, 24),
      };
    `);
    expect(solid).toBe(255);
    expect(holed).toBe(0);
  });

  it('joins overlapping paths given as a list', () => {
    const alpha = inNode<number>(`
      const at = ${alphaAt};
      return at(marks.drawShape(['M0 0H30V30H0Z', 'M18 18H48V48H18Z'], 48), 48, 24, 24);
    `);
    expect(alpha).toBe(255);
  });

  it('writes a valid PNG of the right size', () => {
    const head = inNode<{ signature: string; width: number; height: number }>(`
      const png = marks.encodePng(marks.drawShape(SHAPES.drop, 128), 128);
      return { signature: png.subarray(1, 4).toString('ascii'), width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
    `);
    expect(head).toEqual({ signature: 'PNG', width: 128, height: 128 });
  });
});
