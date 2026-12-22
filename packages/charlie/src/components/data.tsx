import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { areaLook, duration, space, useColors, useOptionalArea, useScheme, useStill, useTheme, type Area } from '../theme';
import { Block, BlockTitle } from './Block';
import { Mark } from './Mark';
import { Fact } from './patterns';
import { Card, Chevron, Icon, Text, useStacked } from './primitives';

/** Which way a figure moved against the one it is compared with. `same` is for a change too small to matter. */
export type Direction = 'up' | 'down' | 'same';

const MOVED: Record<Direction, string> = { up: 'up', down: 'down', same: 'about the same' };

/**
 * One figure with the figure it is compared with beside it: a title, the figure, and a muted line such as "Was 19" or
 * "Usually 3 a week". The comparison is never coloured, and its arrow only says which way: a change is not good or bad by
 * itself. `comparison` must be given; pass `null` only where there is honestly nothing to compare with, and say so in words
 * where history is short ("Not enough history yet"). With `area` it is a block of that area's colour; without, a plain card.
 * It is read aloud as one sentence, with every fact, whatever fits on screen.
 */
export function FigureCard({ title, value, unit, comparison, direction, area, soft, facts, size = 'md', onPress, hint, fill }: {
  title: string; value: string;
  /** What the figure counts, written small after it: "a day", "ml". */
  unit?: string;
  /** The usual figure or the period before, in a few words: "Was 19", "Usually 3". `null` when nothing can be compared. */
  comparison: string | null;
  /** Draws an arrow, or an equals sign, before the comparison, in the same muted colour. */
  direction?: Direction;
  area?: Area;
  /** The paler block, for a guess rather than a fact. A guess never outranks a fact, so keep it `md`. */
  soft?: boolean;
  /** Up to three short figures down the right-hand side. They move under the figure at large text sizes. */
  facts?: { label: string; value: string }[];
  /** `lg` draws the figure at the size of a page's one standout number. */
  size?: 'md' | 'lg';
  onPress?: () => void; hint?: string;
  /** Share a row's width equally with sibling cards. */
  fill?: boolean;
}) {
  const color = useColors();
  const stacked = useStacked();
  const beside = (facts ?? []).slice(0, 3);
  const spoken = [
    `${title}: ${value}${unit ? ` ${unit}` : ''}`,
    comparison ? `${direction ? `${MOVED[direction]}. ` : ''}${comparison}` : undefined,
    ...beside.map((f) => `${f.label} ${f.value}`),
  ].filter(Boolean).join(', ');
  const main = (
    <View style={{ flex: stacked ? undefined : 1, gap: space.xs }}>
      {area ? <BlockTitle area={area} title={title} /> : <Text variant="section" tone="muted">{title}</Text>}
      <Text variant={size === 'lg' ? 'number' : 'heading'}>{value}{unit ? <Text variant="section" tone="muted" style={{ letterSpacing: 0 }}> {unit}</Text> : null}</Text>
      {comparison ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
          {direction ? <Icon name={direction} size={14} tint={area ? color.onBlockMuted : color.muted} /> : null}
          <Text variant="secondary" tone="muted" style={{ flex: 1 }}>{comparison}</Text>
        </View>
      ) : null}
    </View>
  );
  const side = beside.length ? (
    <View style={{ maxWidth: stacked ? undefined : '50%', gap: space.xs, justifyContent: 'center' }}>
      {beside.map((f) => <Fact key={f.label} label={f.label} value={f.value} inline />)}
    </View>
  ) : null;
  const arrow = onPress && !stacked ? <View style={{ justifyContent: 'center' }}><Chevron size={16} tint={area ? color.onBlockMuted : undefined} /></View> : null;
  if (area) {
    return (
      <Block area={area} soft={soft} corner={!beside.length} row={!stacked} fill={fill} onPress={onPress} label={spoken} hint={hint}>
        {main}{side}{arrow}
      </Block>
    );
  }
  return (
    <Card fill={fill} onPress={onPress} label={spoken} hint={hint} accessible accessibilityLabel={spoken}
      style={{ flexDirection: stacked ? 'column' : 'row', gap: stacked ? space.xs : space.lg }}>
      {main}{side}{arrow}
    </Card>
  );
}

/**
 * How far along something is, against a goal the person set themselves: a label, the figures in words ("3 of 5 beds"), and a
 * bar. The bar is one colour whatever the figure; it never turns red or green, because being under or over is not a
 * judgement. Past the goal the bar is simply full and the words say the rest. A change moves the bar quickly; with Reduce
 * Motion on it is drawn at its new length at once.
 */
export function Meter({ label, value, goal, text, area }: {
  label: string; value: number; goal: number;
  /** The figures in words, shown beside the label and read aloud: "3 of 5 beds". */
  text: string;
  area?: Area;
}) {
  const color = useColors();
  const { radius } = useTheme();
  const look = useOptionalArea(area);
  const still = useStill();
  const share = goal > 0 ? Math.min(1, Math.max(0, value / goal)) : 0;
  const shown = useSharedValue(share);
  useEffect(() => {
    shown.set(still ? share : withTiming(share, { duration: duration.quick }));
  }, [shown, share, still]);
  // As long as its track and slid along it, so a change moves the bar without laying the page out again.
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: `${(shown.get() - 1) * 100}%` as const }] }));
  const bar = { height: '100%', width: '100%', borderRadius: radius.pill, backgroundColor: look ? look.mark : color.ink } as const;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`${label}: ${text}`} accessibilityValue={{ min: 0, max: goal, now: Math.min(value, goal), text }} style={{ gap: space.xs }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md }}>
        <Text variant="secondary" tone="muted">{label}</Text>
        <Text variant="secondary" weight="600">{text}</Text>
      </View>
      <View style={{ height: 12, borderRadius: radius.pill, backgroundColor: look ? look.block : color.fill, overflow: 'hidden' }}>
        {still ? <View testID="meter-fill" style={[bar, { transform: [{ translateX: `${(share - 1) * 100}%` as const }] }]} /> : <Animated.View testID="meter-fill" style={[bar, moving]} />}
      </View>
    </View>
  );
}

export type SplitPart = {
  label: string; amount: number;
  /** The part's figure in words: "12, 60%". */
  detail: string;
  area: Area;
};

/**
 * One bar split in proportion to each part, over a row per part with the part's shape, name and figure. The rows carry
 * the meaning, so the bar is never the only way to read it and no part is told apart by colour alone. Use it on a `Card`.
 */
export function SplitBar({ parts }: { parts: SplitPart[] }) {
  const theme = useTheme();
  const scheme = useScheme();
  return (
    <View style={{ gap: space.md }}>
      <View testID="split-bar" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', height: 14, gap: space.xxs, borderRadius: theme.radius.pill, overflow: 'hidden' }}>
        {parts.filter((p) => p.amount > 0).map((p) => (
          <View key={p.label} testID={`split-${p.label}`} style={{ flex: p.amount, minWidth: 4, backgroundColor: areaLook(theme, scheme, p.area).mark, borderRadius: theme.radius.xs }} />
        ))}
      </View>
      <View style={{ gap: space.xs }}>
        {parts.map((p) => (
          <View key={p.label} accessible accessibilityLabel={`${p.label}: ${p.detail}`} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Mark area={p.area} size={14} />
            <Text variant="secondary" style={{ flex: 1 }}>{p.label}</Text>
            <Text variant="secondary" tone="muted">{p.detail}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export type LegendItem = {
  label: string;
  /** Draws the area's shape in its colour, for a series. */
  area?: Area;
  /** For a line on the chart rather than a series: `dash` is a dashed ink line such as an average, `line` the accent "now" line. */
  mark?: 'dash' | 'line';
};

/** Names what a chart's colours and lines stand for. Each series shows its area's shape as well as its colour. */
export function ChartLegend({ items }: { items: LegendItem[] }) {
  const color = useColors();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space.md, rowGap: space.xs }}>
      {items.map((item) => (
        <View key={item.label} style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
          {item.area ? <Mark area={item.area} size={12} />
            : item.mark === 'line' ? <View testID={`legend-line-${item.label}`} style={{ width: 14, height: 2, borderRadius: 1, backgroundColor: color.accent }} />
            : <View testID={`legend-dash-${item.label}`} style={{ flexDirection: 'row', gap: space.xxs }}>{[0, 1, 2].map((k) => <View key={k} style={{ width: 4, height: 1.5, backgroundColor: color.ink }} />)}</View>}
          <Text variant="caption" tone="muted">{item.label}</Text>
        </View>
      ))}
    </View>
  );
}
