import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { controlSize, pressFade, space, touch, useColors, useTheme } from '../theme';
import { AnimatedPressable, usePress } from './press';
import { Card, Chevron, IconButton, Text, useChosen, useTextScale } from './primitives';
import { ariaOnWeb, forTheEye } from './web';

export type StripDay = {
  key: string;
  /** The weekday in a letter or three: "M" or "Mon". */
  weekday: string;
  /** The day of the month: "7". */
  day: string;
  /** What a screen reader says: "Monday 7 December, 2 due". */
  label: string;
  /** Today: outlined in the accent colour. */
  today?: boolean;
  /** There is something on this day: a small dot under the number. Say what in `label`. */
  marked?: boolean;
};

/**
 * A week of days to choose from, side by side. The chosen day is filled and bolder, like a chosen segment; today is
 * outlined; a marked day has a dot, and its `label` says in words what the dot stands for. The screen gives the days
 * already written, so the week starts on whichever day the app's people expect.
 */
export function WeekStrip({ days, value, onChange }: { days: StripDay[]; value: string; onChange: (key: string) => void }) {
  const color = useColors();
  const { radius } = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row' }}>
      {days.map((d) => {
        const on = d.key === value;
        const fg = on ? color.onPrimary : color.ink;
        return (
          <Pressable key={d.key} onPress={() => onChange(d.key)} accessibilityRole="tab" accessibilityLabel={d.label} accessibilityState={{ selected: on }} {...ariaOnWeb({ selected: on })}
            style={({ pressed }) => ({ flex: 1, minHeight: touch + space.sm, paddingHorizontal: space.xxs, opacity: pressed ? pressFade.strong : 1 })}>
            <View testID={`day-${d.key}`} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xxs, paddingVertical: space.xs, borderRadius: radius.sm,
              borderWidth: 1.5, borderColor: on ? color.primary : d.today ? color.accent : 'transparent', backgroundColor: on ? color.primary : 'transparent' }}>
              <Text variant="caption" style={{ color: on ? color.onPrimary : color.muted }}>{d.weekday}</Text>
              <Text variant="bodyStrong" weight={on ? '700' : '500'} style={{ color: fg, fontVariant: ['tabular-nums'] }}>{d.day}</Text>
              <View testID={d.marked ? `day-${d.key}-dot` : undefined} style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: d.marked ? fg : 'transparent' }} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export type MonthDay = {
  key: string;
  /** The day of the month: "7". */
  day: string;
  /** What a screen reader says: "Monday 7 December, 2 due". */
  label: string;
  /** Today: its number is bold and in the accent colour. */
  today?: boolean;
  /** There is something on this day: a small dot under the number. Say what in `label`. */
  marked?: boolean;
  /** A day of the month before or after, there to fill the week: its number is fainter. */
  outside?: boolean;
  /** A day that cannot be chosen, such as one still to come: its number is fainter and it takes no tap. */
  disabled?: boolean;
};

const DATE_CIRCLE = 34;
/** 34 points at 1.35 times is 46, the width of one of seven columns on a narrow phone. */
const DATE_CAP = 1.35;

/**
 * A month of days to choose from, on its own `Card`, a week to a row. The chosen day is filled, today is in the accent colour
 * and a marked day has a dot, all said in words by the day's `label`. Like `WeekStrip`, it is given days already written: whole
 * weeks of them, starting on whichever day the app's people expect. Leave out `onPrevious` or `onNext` to hide that arrow.
 */
export function MonthGrid({ title, weekdays, days, value, onChange, onPrevious, onNext, previousLabel = 'Previous month', nextLabel = 'Next month' }: {
  /** The month in words: "December 2026". */
  title: string;
  /** The heading of each column, in a letter or two, in the order of `days`. */
  weekdays: string[];
  days: MonthDay[];
  /** The chosen day's `key`. */
  value: string; onChange: (key: string) => void;
  onPrevious?: () => void; onNext?: () => void; previousLabel?: string; nextLabel?: string;
}) {
  const color = useColors();
  // A date's circle grows with the text as far as a seventh of the card allows, and the date is held to the same limit.
  const circle = Math.round(DATE_CIRCLE * useTextScale(DATE_CAP));
  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, w) => days.slice(w * 7, w * 7 + 7));
  const arrow = (direction: 'left' | 'right', label: string, onPress?: () => void) =>
    onPress ? <IconButton icon={<Chevron direction={direction} tint={color.ink} />} label={label} onPress={onPress} /> : <View style={{ width: controlSize }} />;
  return (
    <Card style={{ padding: space.md, gap: space.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        <Text variant="heading" accessibilityRole="header" style={{ flex: 1, paddingLeft: space.xs }}>{title}</Text>
        {arrow('left', previousLabel, onPrevious)}
        {arrow('right', nextLabel, onNext)}
      </View>
      {/* The headings are for the eye: each day says its own weekday. */}
      <View {...forTheEye} style={{ flexDirection: 'row' }}>
        {weekdays.map((w, i) => <Text key={i} variant="caption" tone="muted" align="center" style={{ flex: 1 }}>{w}</Text>)}
      </View>
      {weeks.map((week) => (
        <View key={week[0]!.key} style={{ flexDirection: 'row' }}>
          {week.map((d) => <MonthDate key={d.key} day={d} on={d.key === value} circle={circle} onPress={() => onChange(d.key)} />)}
        </View>
      ))}
    </Card>
  );
}

function MonthDate({ day, on, circle, onPress }: { day: MonthDay; on: boolean; circle: number; onPress: () => void }) {
  const color = useColors();
  const { style: pressed, ...press } = usePress({ fade: 'strong' });
  return (
    <AnimatedPressable {...press} disabled={day.disabled} onPress={onPress} accessibilityRole="button" accessibilityLabel={day.label} accessibilityState={{ selected: on, disabled: day.disabled }} {...ariaOnWeb({ pressed: on })}
      style={[{ flex: 1, minHeight: Math.max(touch, circle + space.md), alignItems: 'center', justifyContent: 'center' }, pressed]}>
      <View testID={`date-${day.key}`} style={{ width: circle, height: circle, borderRadius: circle / 2, alignItems: 'center', justifyContent: 'center',
        backgroundColor: !on ? 'transparent' : day.today ? color.accent : color.ink }}>
        <Text variant="secondary" weight={day.today || on ? '700' : '500'} maxFontSizeMultiplier={DATE_CAP}
          style={{ color: on ? color.onPrimary : day.today ? color.accent : day.outside || day.disabled ? color.placeholder : color.ink }}>{day.day}</Text>
      </View>
      <View testID={day.marked ? `date-${day.key}-dot` : undefined} style={{ width: 5, height: 5, borderRadius: 2.5, marginTop: 1, backgroundColor: day.marked ? color.accent : 'transparent' }} />
    </AnimatedPressable>
  );
}

const DAY_CIRCLE = 42;
const DAY_CAP = 2;

/**
 * The days of the week something happens on, as a round toggle for each. At least one stays on: the last cannot be turned off.
 * A chosen day takes the one chosen look (`useChosen`). The circles grow with the phone's text size and stand in
 * two even rows when they no longer fit in one, a little smaller if four would not fit either.
 */
export function DayPicker<T extends string | number>({ days, value, onChange }: {
  /** Each day in the order shown: its value, its letter, and its name in full for a screen reader. */
  days: [T, string, string][];
  value: T[];
  /** Given the chosen days in the order of `days`. */
  onChange: (value: T[]) => void;
}) {
  const grown = Math.round(DAY_CIRCLE * useTextScale(DAY_CAP));
  const [width, setWidth] = useState(0);
  const wraps = width > 0 && days.length * grown + (days.length - 1) * space.xs > width;
  const inRow = Math.ceil(days.length / 2);
  // With a point to spare, as a row filled exactly can lose its last circle to rounding.
  const spare = width - (inRow - 1) * space.sm - 1;
  const size = wraps ? Math.min(grown, Math.floor(spare / inRow)) : grown;
  const toggle = (day: T) => {
    const next = days.map(([v]) => v).filter((v) => value.includes(v) !== (v === day));
    if (next.length) onChange(next);
  };
  return (
    <View testID="day-picker" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: wraps ? 'flex-start' : 'space-between', gap: wraps ? space.sm : 0, paddingRight: wraps ? spare - inRow * size : 0 }}>
      {days.map(([v, letter, name]) => <DayToggle key={v} letter={letter} name={name} on={value.includes(v)} size={size} onPress={() => toggle(v)} />)}
    </View>
  );
}

function DayToggle({ letter, name, on, size, onPress }: { letter: string; name: string; on: boolean; size: number; onPress: () => void }) {
  const color = useColors();
  const chosen = useChosen();
  const { style: pressed, ...press } = usePress();
  return (
    <AnimatedPressable {...press} onPress={onPress} accessibilityRole="checkbox" accessibilityLabel={name} accessibilityState={{ checked: on }} aria-checked={on} hitSlop={size >= touch ? 0 : 4}
      style={[{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center',
        borderWidth: on && chosen.onArea ? 1.5 : 1, borderColor: on ? chosen.line : color.outline, backgroundColor: on ? chosen.fill : color.surface }, pressed]}>
      <Text variant="bodyStrong" maxFontSizeMultiplier={DAY_CAP} style={{ color: on ? chosen.text : color.ink }}>{letter}</Text>
    </AnimatedPressable>
  );
}
