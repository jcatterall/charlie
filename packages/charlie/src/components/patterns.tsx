import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { pressFade, rowHeight, space, touch, useArea, useColors, useTheme, type Area } from '../theme';
import { ListGroup } from './lists';
import { Mark } from './Mark';
import { Card, Chevron, Icon, oneLine, Text, type IconName } from './primitives';

/** One quiet line with an icon, or with `area` that area's shape. Tapping it goes to the thing it names. */
export function IconLine({ icon, area, text, onPress, label }: { icon?: IconName; area?: Area; text: string; onPress?: () => void; label?: string }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={label ?? text}
      // Short to look at, but its tap area still reaches 48 points.
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 32, opacity: pressed ? pressFade.strong : 1 })} hitSlop={(touch - 32) / 2}>
      {area ? <Mark area={area} size={16} /> : icon ? <Icon name={icon} size={16} /> : null}
      <Text variant="secondary" tone="muted" style={{ flex: 1 }}>{text}</Text>
      {onPress ? <Chevron size={14} /> : null}
    </Pressable>
  );
}

/**
 * Numbered steps of one short line each, such as how to export from another app. Each step is read aloud with its number.
 * The numbers sit on circles of `area`'s block, or of the theme's first area.
 */
export function StepList({ steps, area }: { steps: string[]; area: Area }) {
  const { block } = useArea(area);
  return (
    <Card style={{ gap: space.md }}>
      {steps.map((step, i) => (
        <View key={step} accessible accessibilityLabel={`Step ${i + 1}, ${step}`} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: block, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="bodyStrong">{i + 1}</Text>
          </View>
          <Text style={{ flex: 1 }}>{step}</Text>
        </View>
      ))}
    </Card>
  );
}

/** A small label over a figure with a line of context under it, read aloud as one sentence. */
export function Fact({ label, value, detail, inline }: {
  label: string; value: string; detail?: string;
  /** One line, label then figure, right-aligned: for a card's right-hand side. The label shrinks to fit and never wraps. */
  inline?: boolean;
}) {
  const spoken = `${label}: ${value}${detail ? `, ${detail}` : ''}`;
  if (inline) {
    return (
      <View accessible accessibilityLabel={spoken} style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'flex-end', columnGap: space.sm }}>
        <Text variant="caption" tone="muted" {...oneLine} style={{ flexShrink: 1 }}>{label}</Text>
        <Text variant="bodyStrong">{value}</Text>
      </View>
    );
  }
  return (
    <View accessible accessibilityLabel={spoken} style={{ flex: 1, gap: space.xxs }}>
      <Text variant="caption" tone="muted">{label}</Text>
      <Text variant="bodyStrong">{value}</Text>
      {detail ? <Text variant="caption" tone="muted">{detail}</Text> : null}
    </View>
  );
}

/** Lays facts out side by side, wrapping onto more lines when the text is large. */
export function FactRow({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>{children}</View>;
}

/**
 * A large tile. Tiles that act straight away are always filled with their area's block. A tile that is one of a choice
 * (`selected` given) is plain and outlined until chosen, then filled, outlined in ink and ticked, so the choice is never
 * shown by colour alone.
 */
export function Tile({ title, subtitle, area, onPress, height = 104, center, fill, selected }: {
  title: string; subtitle?: string; area?: Area; onPress: () => void; height?: number; center?: boolean;
  /** Share a row's width equally with sibling tiles. */
  fill?: boolean;
  selected?: boolean;
}) {
  const color = useColors();
  const theme = useTheme();
  const { radius } = theme;
  const { block } = useArea(area ?? theme.areaNames[0]!);
  const tint = area ? block : color.surface;
  const choice = selected !== undefined;
  const fillColor = choice && !selected ? color.surface : tint;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title} accessibilityState={choice ? { selected } : undefined}
      style={({ pressed }) => ({ flex: fill ? 1 : undefined, minHeight: height, backgroundColor: fillColor, borderRadius: radius.md, padding: space.lg,
        borderWidth: choice ? 2 : 3, borderColor: selected ? color.ink : choice ? color.line : 'transparent',
        justifyContent: center ? 'center' : 'space-between', alignItems: center ? 'center' : 'stretch', opacity: pressed ? pressFade.slight : 1 })}>
      {selected ? <View style={{ position: 'absolute', top: space.sm, right: space.sm }}><Icon name="check" size={20} tint={color.ink} /></View> : null}
      <Text variant="heading">{title}</Text>
      {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
    </Pressable>
  );
}

/** One choice from a short list, as rows of one `ListGroup` with a radio circle each. */
export function ChoiceList<T extends string>({ options, value, onChange }: { options: [T, string][]; value: T; onChange: (v: T) => void }) {
  const color = useColors();
  return (
    <ListGroup>
      {options.map(([v, label]) => {
        const on = v === value;
        return (
          <Pressable key={v} onPress={() => onChange(v)} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={label}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight, paddingHorizontal: space.lg,
              backgroundColor: pressed ? color.fill : 'transparent' })}>
            {/* The empty ring is muted, not subtle, so it reaches 3:1 and reads as a control. */}
            <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: on ? 6 : 2, borderColor: on ? color.ink : color.muted }} />
            <Text variant={on ? 'bodyStrong' : 'body'} style={{ flex: 1 }}>{label}</Text>
          </Pressable>
        );
      })}
    </ListGroup>
  );
}
