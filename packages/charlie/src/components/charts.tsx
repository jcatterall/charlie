import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { areaLook, space, useColors, useScheme, useTheme, type Area } from '../theme';
import { oneLine, Text } from './primitives';
import { ariaOnWeb } from './web';

const CHART_H = 160;
/** The band above the bars: the scale's top figure on the left, the tapped bar's sentence on the right. */
const BAND = 20;
const LABEL_W = 44;
/** Room at the right for the average line's label, so it never sits on a bar. */
const AVERAGE_GUTTER = 32;
/** Holds the line open so the chart does not jump when a tap fills it. */
const BLANK = ' ';

/** With this many bars or more they are thin, so their corners stay tight and a wide first date is kept inside the card. */
const MANY_BARS = 11;

/**
 * A dashed line made of short dashes, because a dashed border on one side does not draw reliably on iPhone. The gaps are the
 * card's colour, so the line can be followed across a bar nearly as dark, or as pale, as the dashes.
 */
function Dashes({ tint, ground, bottom }: { tint: string; ground: string; bottom: number }) {
  return (
    <View testID="chart-average" pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom, backgroundColor: ground, flexDirection: 'row', gap: space.xs, overflow: 'hidden' }}>
      {Array.from({ length: 60 }, (_, i) => <View key={i} style={{ width: 5, height: 1.5, backgroundColor: tint }} />)}
    </View>
  );
}

export type BarSegment = { amount: number; area: Area };
export type Bar = {
  key: string;
  /** Shown under the bar. Pass '' to leave a gap on a busy chart. */
  label: string;
  /** The bar as one sentence, with its figure: "Tue 3 Nov, 4 waterings". Read aloud, and shown above the bars when tapped. */
  detail: string;
  /** The bar's height, in the chart's `area` colour. */
  amount?: number;
  /** In place of `amount`: parts stacked from the bottom up, each in its own area's colour. Add a `ChartLegend`. */
  segments?: BarSegment[];
  /** A day or week that is not over yet: it keeps its full colour and gains a dashed ink outline. */
  partial?: boolean;
};

/**
 * One bar per day, week or other step, for a `Card`. Tapping a bar names it and its figure in the band above the bars, so
 * nothing floats over them on a small screen, and each bar is a button that reads its sentence aloud. `average` draws a
 * dashed ink line. The chart never colours a bar as high or low. Put a list of the same figures on the page as well: a
 * chart of many bars has bars too thin to tap reliably.
 */
export function BarChart({ bars, area, average, averageLabel = 'Avg', hint, height = CHART_H, format = (n) => String(Math.round(n)) }: {
  bars: Bar[];
  /** The colour of bars given as one `amount`. */
  area: Area;
  average?: number; averageLabel?: string;
  /** Shown in the band until a bar is tapped. Leave it out when the chart explains itself. */
  hint?: string;
  height?: number;
  /** How the figure at the top of the scale is written, for example with a unit. */
  format?: (top: number) => string;
}) {
  const color = useColors();
  const theme = useTheme();
  const scheme = useScheme();
  const [picked, setPicked] = useState<string | null>(null);
  const parts = (b: Bar): BarSegment[] => (b.segments ?? [{ amount: b.amount ?? 0, area }]).filter((s) => s.amount > 0);
  const total = (b: Bar) => parts(b).reduce((sum, s) => sum + s.amount, 0);
  const top = Math.max(1, ...bars.map(total), average ?? 0) * 1.12;
  const chosen = bars.find((b) => b.key === picked) ?? null;
  const gutter = average ? AVERAGE_GUTTER : 0;
  const many = bars.length >= MANY_BARS;
  const corner = many ? theme.radius.xs : theme.radius.sm;
  return (
    <View style={{ gap: space.xs }}>
      <View style={{ height: height + BAND }}>
        {[0, 0.5, 1].map((f) => <View key={f} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: f * height, height: 1, backgroundColor: color.line }} />)}
        <Text variant="axis" tone="muted" style={{ position: 'absolute', left: 0, top: 0 }}>{format(top)}</Text>
        <Text variant="caption" tone={chosen ? 'ink' : 'muted'} weight={chosen ? '700' : undefined} align="right" {...oneLine} accessibilityLiveRegion="polite"
          style={{ position: 'absolute', left: LABEL_W, right: 0, top: 0 }}>{chosen ? chosen.detail : hint || BLANK}</Text>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', marginRight: gutter }}>
          {bars.map((b) => {
            const sum = total(b);
            const dim = chosen != null && chosen.key !== b.key;
            return (
              <Pressable key={b.key} testID={`bar-${b.key}`} onPress={() => setPicked(picked === b.key ? null : b.key)} accessibilityRole="button" accessibilityLabel={b.detail}
                accessibilityState={{ selected: picked === b.key }} {...ariaOnWeb({ pressed: picked === b.key })} style={{ flex: 1, height: '100%', justifyContent: 'flex-end', paddingHorizontal: bars.length > 20 ? 1 : 2 }}>
                {sum === 0 ? (
                  <View testID={`bar-${b.key}-none`} style={{ height: 2, borderRadius: 1, backgroundColor: color.line }} />
                ) : (
                  <View testID={b.partial ? `bar-${b.key}-so-far` : `bar-${b.key}-fill`}
                    style={{ height: Math.max(3, (sum / top) * height), borderRadius: corner, overflow: 'hidden', flexDirection: 'column-reverse', gap: 1, opacity: dim ? 0.35 : 1,
                      ...(b.partial ? { borderWidth: 1.5, borderStyle: 'dashed' as const, borderColor: color.ink, padding: 1.5 } : {}) }}>
                    {parts(b).map((s, i) => <View key={i} style={{ flex: s.amount, backgroundColor: areaLook(theme, scheme, s.area).mark, borderRadius: b.partial ? (parts(b).length > 1 ? 1 : Math.max(1, corner - 3)) : 0 }} />)}
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
        {average ? <Dashes tint={color.ink} ground={color.surface} bottom={(average / top) * height} /> : null}
        {average ? (
          <Text variant="axis" tone="muted" align="right" importantForAccessibility="no" accessibilityElementsHidden
            style={{ position: 'absolute', right: 0, bottom: (average / top) * height + 2, width: AVERAGE_GUTTER }}>{averageLabel}</Text>
        ) : null}
      </View>
      {/* Each label is centred under its bar but free to be wider than it, so a date under a thin bar is not cut short. The first
          of many starts at the chart's edge instead, where centring would hang it outside the card's margin. */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ marginRight: gutter }}>
        <Text variant="axis" style={{ opacity: 0 }}>{BLANK}</Text>
        {bars.map((b, i) => (b.label ? (
          <Text key={b.key} variant="axis" tone="muted" align={many && i === 0 ? 'left' : 'center'} {...oneLine}
            style={{ position: 'absolute', top: 0, width: LABEL_W, ...(many && i === 0 ? { left: 0 } : { left: `${((i + 0.5) / bars.length) * 100}%`, marginLeft: -LABEL_W / 2 }) }}>{b.label}</Text>
        ) : null))}
      </View>
    </View>
  );
}

export type RangeSpan = {
  key: string;
  /** Where it starts and ends, as a share of the bar from 0 to 1. */
  start: number; end: number;
  area: Area;
  /** Something expected rather than recorded: drawn as a dashed outline, never as a paler version of the same block. */
  expected?: boolean;
};

export type RangeTick = { at: number; label: string };

/** The track shows this much all round its spans, whose corners are the track's less the gap. */
const TRACK_GAP = 3;

/**
 * One stretch of time or distance as a bar, with a block for each span along it: a day from midnight to midnight, a season,
 * a route. `ticks` name points along the scale, and `marker` draws the accent "now" line. It is a picture, so `label` is
 * the one sentence a screen reader hears in its place, and it should say what the spans add up to. Use one scale per bar,
 * and the same ticks on bars that sit together, so they can be read against each other.
 */
export function RangeBar({ spans, ticks = [], marker, markerLabel = 'Now', label }: {
  spans: RangeSpan[]; ticks?: RangeTick[];
  /** Where "now" is, from 0 to 1. */
  marker?: number; markerLabel?: string;
  label: string;
}) {
  const color = useColors();
  const theme = useTheme();
  const scheme = useScheme();
  const pct = (n: number) => `${Math.min(100, Math.max(0, n * 100))}%` as const;
  // The marker's word sits on the scale under its line; a tick it would overlap steps aside.
  const nearMarker = (at: number) => marker != null && Math.abs(marker - at) < 0.1;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ gap: space.xs }}>
      <View style={{ height: 28, borderRadius: theme.radius.sm, backgroundColor: color.fill, paddingHorizontal: TRACK_GAP }}>
        <View style={{ flex: 1 }}>
          {spans.map((s) => {
            const look = areaLook(theme, scheme, s.area);
            return (
              // A short span keeps a visible block rather than a hairline.
              <View key={s.key} testID={`span-${s.key}`} style={{ position: 'absolute', top: TRACK_GAP, bottom: TRACK_GAP, left: pct(s.start), width: pct(s.end - s.start), minWidth: 6, borderRadius: Math.max(theme.radius.sm - TRACK_GAP, 0),
                ...(s.expected ? { borderWidth: 1.5, borderStyle: 'dashed' as const, borderColor: look.mark } : { backgroundColor: look.mark }) }} />
            );
          })}
          {marker == null ? null : <View testID="range-marker" style={{ position: 'absolute', top: 0, bottom: 0, left: pct(marker), width: 2, backgroundColor: color.accent }} />}
        </View>
      </View>
      {ticks.length || marker != null ? (
        <View style={{ marginHorizontal: TRACK_GAP }}>
          <Text variant="caption" style={{ opacity: 0 }}>{BLANK}</Text>
          {ticks.map((t) => (nearMarker(t.at) ? null : <Text key={t.label} variant="caption" tone="muted" style={{ position: 'absolute', top: 0, left: pct(Math.min(t.at, 0.9)) }}>{t.label}</Text>))}
          {marker == null ? null : <Text variant="caption" tone="accent" weight="700" style={{ position: 'absolute', top: 0, left: pct(Math.min(marker, 0.88)) }}>{markerLabel}</Text>}
        </View>
      ) : null}
    </View>
  );
}

/** The tallest a card's bars are drawn, so a full-width card keeps the grid's one height. */
const MINI_H = 44;

/**
 * A small row of bars for the right of a full-width `BlockCard`, such as a week of rain: one bar a day in the area's strong
 * colour, a hairline for a day with none, and a short label under each. It is a glance, not a chart, so nothing is tapped:
 * the whole row is read as one sentence, `label`, and the card's own figure says the total.
 */
export function MiniBars({ bars, area, label }: {
  bars: { label: string; amount: number }[];
  area: Area;
  /** The row read aloud, such as "Rain by day: today none, Saturday 4 mm". */
  label: string;
}) {
  const color = useColors();
  const theme = useTheme();
  const scheme = useScheme();
  const top = Math.max(1, ...bars.map((b) => b.amount));
  const ink = areaLook(theme, scheme, area).mark;
  return (
    <View accessible accessibilityLabel={label} testID="mini-bars" style={{ flex: 1, maxWidth: '55%', justifyContent: 'flex-end', gap: space.xxs }}>
      <View style={{ height: MINI_H, flexDirection: 'row', alignItems: 'flex-end', gap: space.xs }}>
        {bars.map((b, i) => (
          <View key={i} testID={b.amount > 0 ? 'mini-bar-fill' : 'mini-bar-none'}
            style={{ flex: 1, height: b.amount > 0 ? Math.max(4, (b.amount / top) * MINI_H) : 2, borderRadius: theme.radius.xs, backgroundColor: b.amount > 0 ? ink : color.onBlockMuted, opacity: b.amount > 0 ? 1 : 0.35 }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: space.xs }}>
        {bars.map((b, i) => (
          <Text key={i} variant="axis" align="center" {...oneLine} style={{ flex: 1, color: color.onBlockMuted }}>{b.label}</Text>
        ))}
      </View>
    </View>
  );
}
