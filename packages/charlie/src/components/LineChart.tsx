import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { space, useArea, useColors, useTheme, type Area } from '../theme';
import { ariaOnWeb, forTheEye } from './web';
import { oneLine, Text, useTextScale } from './primitives';

const CHART_H = 240;
/** Holds the band above the chart open, so the chart does not jump when a tap fills it. */
const BLANK = ' ';
/** Keeps a point at either end whole, inside the chart. */
const END_ROOM = 8;
const DOT = 14;
const LINE = 2.5;
/** Two points nearer than this have little or no line showing between them, as each point's plain edge covers it. */
const CLOSE = 20;
/** The scales' words grow with the phone's text size up to double, so they never squeeze the plot to nothing. */
const SCALE_CAP = 2;

export type LinePoint = {
  key: string;
  /** Where it stands along the chart and up it, in the units of `xFrom`, `xTo` and `yTicks`. */
  x: number; y: number;
  /** The point as one sentence, with its figure: "Sun 1 Nov: 34 cm". Read aloud, and shown above the chart when tapped. */
  detail: string;
};
export type LineTick = { at: number; label: string };

/** The width a chart was last measured at, so the next one opened draws its line in its first frame. Each then measures its own. */
let lastWidth = 0;

/**
 * A point's touch target: its whole column, from halfway to the point before to halfway to the next, as a bar chart's is.
 * Points close together would leave no room for a target round each dot.
 */
function column(xs: number[], i: number, width: number) {
  const left = i === 0 ? 0 : (xs[i - 1]! + xs[i]!) / 2;
  const right = i === xs.length - 1 ? width : (xs[i]! + xs[i + 1]!) / 2;
  return { left, width: right - left };
}

/**
 * One measure over time, for a `Card`: a point for each figure, joined in order by a line. The distance between points is
 * true, so a gap in the figures shows as a gap. Tapping a point names it in the band above the chart, and each point is a
 * button that reads its sentence aloud. The screen gives the marks along both scales for the room there is, so they thin
 * out in larger text rather than overlap. Drawn from plain views, with no movement.
 */
export function LineChart({ points, area, xFrom, xTo, xTicks, yTicks, yLabel = String, unit, xTitle, tag }: {
  /** In order along the chart, first to last. */
  points: LinePoint[];
  area: Area;
  /** Where the chart starts and ends. */
  xFrom: number; xTo: number;
  /** The marks along the foot, no more than `most` of them. */
  xTicks: (most: number) => LineTick[];
  /** Round figures for the scale up the side, lowest first and about `most` of them. The first and last are its ends. */
  yTicks: (most: number) => number[];
  /** How a figure on that scale is written. */
  yLabel?: (value: number) => string;
  /** The scale's unit, written once above it: "cm". */
  unit: string;
  /** A line under the chart, only when its marks do not say it all: "Weeks from sowing". */
  xTitle?: string;
  /** A small label at the top left for how the chart is drawn: "Estimated". */
  tag?: string;
}) {
  const color = useColors();
  const { radius } = useTheme();
  const { mark } = useArea(area);
  const scale = useTextScale(SCALE_CAP);
  const [width, setWidth] = useState(lastWidth);
  const [picked, setPicked] = useState<string | null>(null);
  const chosen = points.find((p) => p.key === picked);

  const sideW = Math.ceil(34 * scale);
  const labelW = Math.ceil(48 * scale);
  const ys = yTicks(Math.max(3, Math.floor(CHART_H / (32 * scale))));
  const xs = width > 0 ? xTicks(Math.max(2, Math.floor(width / (46 * scale)))) : [];
  const low = ys[0] ?? 0, high = ys[ys.length - 1] ?? 1;
  const across = (v: number) => END_ROOM + ((v - xFrom) / ((xTo - xFrom) || 1)) * (width - END_ROOM * 2);
  const down = (v: number) => CHART_H - ((v - low) / ((high - low) || 1)) * CHART_H;

  const at = width > 0 ? points.map((p) => ({ ...p, left: across(p.x), top: down(p.y) })) : [];
  const lefts = at.map((p) => p.left);
  const joins = at.slice(1).map((p, i) => {
    const from = at[i]!;
    const dx = p.left - from.left, dy = p.top - from.top;
    const length = Math.hypot(dx, dy);
    return {
      close: length < CLOSE,
      line: (
        <View key={`join-${p.key}`} testID={`line-join-${p.key}`} pointerEvents="none" style={{ position: 'absolute', width: length, height: LINE, backgroundColor: mark,
          left: (from.left + p.left) / 2 - length / 2, top: (from.top + p.top) / 2 - LINE / 2, transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }] }} />
      ),
    };
  });

  return (
    <View style={{ gap: space.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        {tag ? (
          <View testID="line-chart-tag" style={{ backgroundColor: color.fill, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xxs }}>
            <Text variant="caption" weight="700" maxFontSizeMultiplier={SCALE_CAP}>{tag}</Text>
          </View>
        ) : null}
        <Text variant="caption" weight="700" align="right" accessibilityLiveRegion="polite" style={{ flex: 1 }}>{chosen ? chosen.detail : BLANK}</Text>
      </View>
      <Text variant="axis" tone="muted" maxFontSizeMultiplier={SCALE_CAP}>{unit}</Text>
      <View style={{ flexDirection: 'row', height: CHART_H, marginTop: space.xs }}>
        {/* The scale has a column of its own, so no point or line can cover it. */}
        <View {...forTheEye} style={{ width: sideW }}>
          {ys.map((v) => (
            <Text key={v} variant="axis" tone="muted" align="right" maxFontSizeMultiplier={SCALE_CAP}
              style={{ position: 'absolute', left: 0, right: space.xs, top: down(v) - 9 * scale }}>{yLabel(v)}</Text>
          ))}
        </View>
        <View testID="line-chart" style={{ flex: 1 }} onLayout={(e) => { lastWidth = e.nativeEvent.layout.width; setWidth(lastWidth); }}>
          {ys.map((v) => <View key={`y-${v}`} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: down(v), height: 1, backgroundColor: color.line }} />)}
          {xs.map((t) => <View key={`x-${t.at}`} pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: across(t.at), width: 1, backgroundColor: color.line }} />)}
          {joins.filter((j) => !j.close).map((j) => j.line)}
          {at.map((p, i) => {
            const on = p.key === picked;
            const target = column(lefts, i, width);
            return (
              <Pressable key={p.key} testID={`line-point-${p.key}`} onPress={() => setPicked(on ? null : p.key)}
                accessibilityRole="button" accessibilityLabel={p.detail} accessibilityState={{ selected: on }} {...ariaOnWeb({ pressed: on })}
                style={{ position: 'absolute', top: 0, bottom: 0, ...target }}>
                <View testID={`line-dot-${p.key}`} style={{ position: 'absolute', left: p.left - target.left - DOT / 2, top: p.top - DOT / 2, width: DOT, height: DOT, borderRadius: DOT / 2,
                  backgroundColor: mark, borderWidth: on ? 3 : 2, borderColor: on ? color.ink : color.surface }} />
              </Pressable>
            );
          })}
          {/* Over the points rather than under them, in the points' own colour, so only their edges show it. */}
          {joins.filter((j) => j.close).map((j) => j.line)}
        </View>
      </View>
      <View {...forTheEye} style={{ marginLeft: sideW, height: Math.ceil(18 * scale) }}>
        {xs.map((t, i) => {
          // The end labels keep inside the chart: the first runs rightwards from its line, the last ends at its line.
          const line = across(t.at);
          const first = i === 0 && line < labelW / 2, last = i === xs.length - 1 && line + labelW / 2 > width;
          const left = first ? Math.max(0, line - 2) : last ? Math.min(width, line + 2) - labelW : Math.min(Math.max(0, line - labelW / 2), width - labelW);
          return (
            <Text key={t.at} variant="axis" tone="muted" align={first ? 'left' : last ? 'right' : 'center'} maxFontSizeMultiplier={SCALE_CAP} {...oneLine}
              style={{ position: 'absolute', width: labelW, left }}>{t.label}</Text>
          );
        })}
      </View>
      {xTitle ? <Text variant="caption" tone="muted" align="center" style={{ marginLeft: sideW }}>{xTitle}</Text> : null}
    </View>
  );
}
