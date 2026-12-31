import type { Neutrals } from './palette';
import { areaLook, type Scheme, type Theme } from './theme';

/** WCAG 2 relative luminance of a "#RRGGBB" colour. */
export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast ratio between two "#RRGGBB" colours, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Text needs 4.5:1 (WCAG 1.4.3); shapes, outlines and chosen controls need 3:1 (WCAG 1.4.11). */
export const TEXT_CONTRAST = 4.5;
export const SHAPE_CONTRAST = 3;

type Pair = { what: string; fg: string; bg: string; min: number };

function pairs(theme: Theme, scheme: Scheme): Pair[] {
  const n: Neutrals = theme.neutrals[scheme];
  const out: Pair[] = [];
  const text = (what: string, fg: string, bg: string) => out.push({ what, fg, bg, min: TEXT_CONTRAST });
  const shape = (what: string, fg: string, bg: string) => out.push({ what, fg, bg, min: SHAPE_CONTRAST });

  for (const ground of ['bg', 'surface', 'fill'] as const) {
    text(`ink text on ${ground}`, n.ink, n[ground]);
    text(`muted text on ${ground}`, n.muted, n[ground]);
  }
  for (const tone of ['accent', 'ok', 'warn', 'danger'] as const) {
    text(`${tone} text on bg`, n[tone], n.bg);
    text(`${tone} text on surface`, n[tone], n.surface);
  }
  text('danger text on fill', n.danger, n.fill);
  text('placeholder text on surface', n.placeholder, n.surface);
  for (const ground of ['bg', 'surface'] as const) shape(`a control's outline on ${ground}`, n.outline, n[ground]);
  text('bar text on bar', n.onBar, n.bar);
  text('button text on primary', n.onPrimary, n.primary);
  text('button text on danger', n.onPrimary, n.danger);
  text('button text on warn', n.onPrimary, n.warn);
  text('button text on okButton', n.onOkButton, n.okButton);
  shape('a chosen segment against its track (primary on fill)', n.primary, n.fill);

  for (const area of theme.areaNames) {
    for (const soft of [false, true]) {
      const look = areaLook(theme, scheme, area, soft);
      const block = `area "${area}" ${soft ? 'soft block' : 'block'}`;
      text(`ink text on ${block}`, n.ink, look.block);
      text(`muted text on ${block}`, n.onBlockMuted, look.block);
      text(`ink text on ${block}'s corner shape`, n.ink, look.shape);
      text(`muted text on ${block}'s corner shape`, n.onBlockMuted, look.shape);
      shape(`the mark on ${block}`, look.mark, look.block);
    }
    // Charts and timelines draw an area's mark off its block: bars on a card, spans on a track, a node on the page.
    const { mark } = areaLook(theme, scheme, area);
    for (const ground of ['bg', 'surface', 'fill'] as const) shape(`area "${area}" mark on ${ground}`, mark, n[ground]);
  }
  return out;
}

/**
 * Checks every colour pairing a theme can produce, in light and dark: text on the page, cards and every area's block,
 * and each area's shape on its block. Returns one sentence per failure, so an empty list means it passes.
 *
 *   test('theme contrast', () => expect(checkThemeContrast(theme)).toEqual([]));
 */
export function checkThemeContrast(theme: Theme): string[] {
  const failures: string[] = [];
  for (const scheme of ['light', 'dark'] as const) {
    for (const { what, fg, bg, min } of pairs(theme, scheme)) {
      const ratio = contrast(fg, bg);
      if (ratio < min) failures.push(`${scheme}: ${what} is ${ratio.toFixed(2)}:1 (${fg} on ${bg}); needs ${min}:1`);
    }
  }
  return failures;
}
