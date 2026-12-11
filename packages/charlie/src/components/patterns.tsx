import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { pressFade, rowHeight, space, touch, useArea, useColors, useTheme, type Area } from '../theme';
import { ListGroup } from './lists';
import { Mark } from './Mark';
import { Card, Chevron, Icon, Text, useOneLine, type IconName } from './primitives';

/** One quiet line with an icon, or with `area` that area's shape. Tapping it goes to the thing it names. */
export function IconLine({ icon, area, text, onPress, label }: { icon?: IconName; area?: Area; text: string; onPress?: () => void; label?: string }) {
  const look = { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 32 } as const;
  const content = (
    <>
      {area ? <Mark area={area} size={16} /> : icon ? <Icon name={icon} size={16} /> : null}
      <Text variant="secondary" tone="muted" style={{ flex: 1 }}>{text}</Text>
      {onPress ? <Chevron size={14} /> : null}
    </>
  );
  // A line that goes nowhere is plain text, never a button switched off, which a screen reader would call "dimmed".
  if (!onPress) return <View accessible accessibilityLabel={label ?? text} style={look}>{content}</View>;
  return (
    // Short to look at, but its tap area still reaches 48 points.
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label ?? text} hitSlop={(touch - 32) / 2}
      style={({ pressed }) => ({ ...look, opacity: pressed ? pressFade.strong : 1 })}>
      {content}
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
  /**
   * One line, label then figure, right-aligned: for a card's right-hand side. The label shrinks to fit and never wraps.
   * At the largest text sizes the pair starts at the left and wraps instead, so nothing is cut off.
   */
  inline?: boolean;
}) {
  const spoken = `${label}: ${value}${detail ? `, ${detail}` : ''}`;
  const fit = useOneLine();
  if (inline) {
    return (
      <View accessible accessibilityLabel={spoken} style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: fit ? 'flex-end' : 'flex-start', flexWrap: fit ? 'nowrap' : 'wrap', columnGap: space.sm }}>
        <Text variant="caption" tone="muted" {...fit} style={{ flexShrink: 1 }}>{label}</Text>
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
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={[title, subtitle].filter(Boolean).join(', ')} accessibilityState={choice ? { selected } : undefined}
      style={({ pressed }) => ({ flex: fill ? 1 : undefined, minHeight: height, backgroundColor: fillColor, borderRadius: radius.md, padding: space.lg,
        borderWidth: choice ? 2 : 3, borderColor: selected ? color.ink : choice ? color.outline : 'transparent',
        justifyContent: center ? 'center' : 'space-between', alignItems: center ? 'center' : 'stretch', opacity: pressed ? pressFade.slight : 1 })}>
      {selected ? <View style={{ position: 'absolute', top: space.sm, right: space.sm }}><Icon name="check" size={20} tint={color.ink} /></View> : null}
      <Text variant="heading">{title}</Text>
      {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
    </Pressable>
  );
}

/**
 * One choice from a short list, as rows of one `ListGroup` with a radio circle each. An option's third item is a muted line
 * under its label, such as "Done 08:53, by Sam". `mark="tick"` is for rows whose second line is a status: the chosen row is
 * filled and has a tick at its end, and no row has a circle, because an empty circle beside "Done 08:53" reads as a thing not
 * yet done.
 */
export function ChoiceList<T extends string>({ options, value, onChange, mark = 'ring' }: {
  options: [T, string, string?][]; value: T; onChange: (v: T) => void; mark?: 'ring' | 'tick';
}) {
  const color = useColors();
  return (
    <ListGroup>
      {options.map(([v, label, detail]) => {
        const on = v === value;
        return (
          <Pressable key={v} onPress={() => onChange(v)} accessibilityRole="radio" accessibilityState={{ checked: on }}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: detail ? space.sm : 0,
              backgroundColor: pressed || (on && mark === 'tick') ? color.fill : 'transparent' })}>
            {/* The empty ring is the outline colour, 3:1 on a card, so it reads as a control. */}
            {mark === 'ring' ? <View testID={`radio-ring-${v}`} style={{ width: 20, height: 20, borderRadius: 10, borderWidth: on ? 6 : 2, borderColor: on ? color.ink : color.outline }} /> : null}
            <View style={{ flex: 1 }}>
              <Text variant={on ? 'bodyStrong' : 'body'}>{label}</Text>
              {detail ? <Text variant="secondary" tone="muted">{detail}</Text> : null}
            </View>
            {mark === 'tick' && on ? <View testID={`choice-tick-${v}`}><Icon name="check" size={20} tint={color.ink} /></View> : null}
          </Pressable>
        );
      })}
    </ListGroup>
  );
}
