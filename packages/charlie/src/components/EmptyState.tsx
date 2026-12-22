import type { ReactNode } from 'react';
import { View } from 'react-native';

import { areaLook, mix, space, useColors, useScheme, useTheme, type Area, type Palette, type Scheme, type Shape, type Theme } from '../theme';
import { Mark } from './Mark';
import { Button, Card, Text } from './primitives';

const PANEL_H = 132;

/** What a drawing is made from: the block it sits on, ink for the solid parts, and softer colours for what is not there yet. */
type Inks = { block: string; mark: string; ink: string; ghost: string; faint: string; dashed: string; paper: string; shapes: Shape[] };

function inks(theme: Theme, scheme: Scheme, color: Palette, area: Area): Inks {
  const { block, mark, shape } = areaLook(theme, scheme, area);
  // The theme's first three areas' shapes, for drawings of "a day" or "things arriving".
  const shapes = [0, 1, 2].map((i) => theme.areas[theme.areaNames[i % theme.areaNames.length]!]!.shape as Shape);
  return { block, mark, ink: color.ink, ghost: shape, faint: mix(block, color.ink, 0.13), dashed: mix(block, color.ink, 0.45), paper: color.surface, shapes };
}

/** A day with nothing on it: a dotted line through the day, and three of the app's shapes that would sit on it, not yet filled in. */
function Day({ c }: { c: Inks }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <View style={{ position: 'absolute', left: '8%', right: '8%', flexDirection: 'row', justifyContent: 'space-between' }}>
        {Array.from({ length: 16 }, (_, i) => <View key={i} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: c.dashed }} />)}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}>
        {c.shapes.map((shape, i) => <Mark key={i} shape={shape} size={46} tint={c.ghost} />)}
      </View>
    </View>
  );
}

/** Too few days to compare: two bars drawn, and outlines where the rest will go. */
function Trend({ c }: { c: Inks }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: space.sm, paddingHorizontal: 22, paddingTop: 26, paddingBottom: 22 }}>
      {[0.5, 0.8, 0.65, 0.9, 0.55, 0.75, 1].map((share, i) => (
        <View key={i} testID={i < 2 ? 'empty-bar-drawn' : 'empty-bar-to-come'} style={{ flex: 1, height: `${share * 100}%`, borderRadius: 7,
          ...(i < 2 ? { backgroundColor: c.ink } : { borderWidth: 2, borderStyle: 'dashed', borderColor: c.dashed }) }} />
      ))}
    </View>
  );
}

/** Something that comes round again: a dashed ring with a capsule as its hand. */
function Round({ c }: { c: Inks }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 104, height: 104, borderRadius: 52, borderWidth: 3, borderStyle: 'dashed', borderColor: c.dashed, alignItems: 'center', justifyContent: 'center' }}>
        <Mark shape="capsule" size={58} tint={c.ink} />
      </View>
    </View>
  );
}

/** Three weeks of days with only today marked. */
function Month({ c }: { c: Inks }) {
  return (
    <View style={{ flex: 1, paddingVertical: 20, paddingHorizontal: 24, gap: 6 }}>
      {[0, 1, 2].map((week) => (
        <View key={week} style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
          {Array.from({ length: 7 }, (_, day) => <View key={day} style={{ flex: 1, borderRadius: 8, backgroundColor: week === 1 && day === 2 ? c.ink : c.faint }} />)}
        </View>
      ))}
      <View style={{ position: 'absolute', right: '15%', top: 10 }}><Mark shape="pebble" size={42} tint={c.mark} turn={12} /></View>
    </View>
  );
}

/** Things moving in, as when importing: an old phone drawn in outline, a dotted trail, and three of the app's shapes arriving. */
function Move({ c }: { c: Inks }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md }}>
      <View style={{ width: 52, height: 88, borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: c.dashed, padding: 10, paddingTop: 16, gap: 6 }}>
        {(['100%', '100%', '60%'] as const).map((width, i) => <View key={i} style={{ width, height: 5, borderRadius: 3, backgroundColor: c.faint }} />)}
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[0, 1, 2, 3].map((i) => <View key={i} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: c.dashed }} />)}
      </View>
      <View style={{ width: 104, height: 96 }}>
        <View style={{ position: 'absolute', left: 0, top: 4 }}><Mark shape={c.shapes[0]} size={44} tint={c.ink} turn={-12} /></View>
        <View style={{ position: 'absolute', right: 4, top: 0 }}><Mark shape={c.shapes[1]} size={38} tint={c.mark} turn={8} /></View>
        <View style={{ position: 'absolute', left: 30, bottom: 0 }}><Mark shape={c.shapes[2]} size={46} tint={c.mark} turn={-4} /></View>
      </View>
    </View>
  );
}

/** A small stack of blank sheets, the top one with a cursor waiting on it. */
function Sheets({ c }: { c: Inks }) {
  const { radius } = useTheme();
  const rule = mix(c.paper, c.ink, 0.16);
  const sheet = (turn: number, shift: number, lines: ReactNode) => (
    <View style={{ position: 'absolute', top: 22, width: 92, height: 104, borderRadius: radius.sm, backgroundColor: c.paper, padding: 14, gap: space.sm,
      borderWidth: 1, borderColor: c.faint, transform: [{ translateX: shift }, { rotate: `${turn}deg` }] }}>{lines}</View>
  );
  const line = (width: `${number}%`) => <View style={{ width, height: 5, borderRadius: 3, backgroundColor: rule }} />;
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      {sheet(-9, -32, <>{line('100%')}{line('100%')}</>)}
      {sheet(7, 32, <>{line('100%')}{line('100%')}</>)}
      {sheet(-1, 0, <>{line('100%')}{line('60%')}<View style={{ width: 5, height: 16, borderRadius: 2, backgroundColor: c.ink }} /></>)}
    </View>
  );
}

/** Not yet: a moon over an empty band where a time would go. */
function Wait({ c }: { c: Inks }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingTop: 6, paddingBottom: 14 }}>
      <Mark shape="moon" size={88} tint={c.ink} />
      <View style={{ width: '64%', height: 16, borderRadius: 8, borderWidth: 2, borderStyle: 'dashed', borderColor: c.dashed }} />
    </View>
  );
}

/** An area with nothing in it yet: its shape, with two fainter ones behind. */
function Shapes({ c, area }: { c: Inks; area: Area }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm }}>
      <Mark area={area} size={50} tint={c.ghost} turn={-14} />
      <Mark area={area} size={86} tint={c.mark} />
      <Mark area={area} size={50} tint={c.ghost} turn={16} />
    </View>
  );
}

/** Things people make for themselves, none made yet: one picture large in ink, with two fainter ones turned beside it. */
function Play({ c }: { c: Inks }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md }}>
      <Mark shape={c.shapes[0]} size={50} tint={c.ghost} turn={-10} />
      <Mark shape={c.shapes[1]} size={86} tint={c.ink} />
      <Mark shape={c.shapes[2]} size={50} tint={c.ghost} turn={10} />
    </View>
  );
}

const ARTS = { day: Day, trend: Trend, round: Round, month: Month, sheets: Sheets, wait: Wait, move: Move, play: Play } as const;
/**
 * The named drawings: `day` (an empty day), `trend` (too little to compare), `round` (something that repeats), `month` (a
 * calendar), `sheets` (notes or documents), `wait` (not yet), `move` (importing), `play` (things people make for themselves).
 */
export type EmptyArt = keyof typeof ARTS;

/**
 * What a page shows when it has nothing to list: a drawing on a block of colour, what is missing in a few words, one short
 * line, and the button that adds it. Give `art` for one of the named drawings, or only `area` for that area's own shape.
 * `picture` puts a drawing of your own in its place, such as an illustration or a mascot.
 * The drawing sits on `area`'s block, or the theme's first area. It is still, so it is the same with Reduce Motion on.
 * Never show sample entries, and never tell people what they have not done.
 */
export function EmptyState({ art, picture, area, shapes, title, line, action }: {
  art?: EmptyArt;
  /**
   * A drawing of your own, in place of `art`. It fills the coloured panel, which is as wide as the card, 132 points tall and cuts
   * off what goes past its corners. A screen reader skips it, so it holds no words or buttons. Keep it still with Reduce Motion on.
   */
  picture?: ReactNode;
  /** The area whose colour the drawing sits on. */
  area: Area;
  /**
   * The three pictures `day`, `move` and `play` draw, left to right; `play` draws the middle one large. Leave it out for the
   * shapes of the theme's first three areas. Give a family's own activity icons to `play`, for example.
   */
  shapes?: [Shape, Shape, Shape];
  title: string; line?: string; action?: { label: string; onPress: () => void };
}) {
  const color = useColors();
  const theme = useTheme();
  const { radius } = theme;
  const scheme = useScheme();
  const base = inks(theme, scheme, color, area);
  const c = shapes ? { ...base, shapes } : base;
  const Art = art ? ARTS[art] : null;
  const hasPicture = picture != null && picture !== false;
  return (
    <Card style={{ padding: space.md, gap: space.sm }}>
      <View testID={`empty-${hasPicture ? 'picture' : art ?? area}`} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={{ height: PANEL_H, borderRadius: radius.md, backgroundColor: c.block, overflow: 'hidden' }}>
        {hasPicture ? picture : Art ? <Art c={c} /> : <Shapes c={c} area={area} />}
      </View>
      <View style={{ paddingHorizontal: space.xs, paddingBottom: space.xs, gap: space.xs }}>
        <Text variant="heading" accessibilityRole="header">{title}</Text>
        {line ? <Text variant="secondary" tone="muted">{line}</Text> : null}
        {action ? <View style={{ alignSelf: 'flex-start', marginTop: space.sm }}><Button size="sm" label={action.label} onPress={action.onPress} /></View> : null}
      </View>
    </Card>
  );
}
