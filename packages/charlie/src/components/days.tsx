import { Pressable, View } from 'react-native';

import { pressFade, space, touch, useColors, useTheme } from '../theme';
import { Text } from './primitives';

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
          <Pressable key={d.key} onPress={() => onChange(d.key)} accessibilityRole="tab" accessibilityLabel={d.label} accessibilityState={{ selected: on }}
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
