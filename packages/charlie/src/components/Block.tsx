import type { ReactNode } from 'react';
import { View, type AccessibilityActionEvent, type DimensionValue } from 'react-native';

import { OnBlock, space, useArea, useColors, type Area, type Shape, useTheme } from '../theme';
import { Mark } from './Mark';
import { AnimatedPressable, usePress } from './press';
import { Text } from './primitives';

/** A job a screen reader offers on a card or row, beside its tap: a button drawn inside it, or what a long press does. */
export type SpokenAction = { label: string; onPress: () => void };

/**
 * The props that offer `actions` in VoiceOver's and TalkBack's actions menu. A button inside a pressable card cannot be reached
 * by VoiceOver, and a long press is a gesture some people cannot make, so each is also an action named for what it does.
 * With none left it says so, as Android keeps offering the last ones otherwise. Empty entries are skipped, so `[canEdit && { label: 'Edit', onPress }]` works.
 */
export function spokenActions(actions: (SpokenAction | null | undefined | false)[]) {
  const all = actions.filter((a): a is SpokenAction => !!a);
  return {
    accessibilityActions: all.map((a) => ({ name: a.label, label: a.label })),
    onAccessibilityAction: (e: AccessibilityActionEvent) => all.find((a) => a.label === e.nativeEvent.actionName)?.onPress(),
  };
}

/** The outline's width. A block without one has it as padding, so both are the same size and the corner shape reaches the edge. */
const OUTLINE = 2;

/**
 * A card filled with its area's block colour, with the area's shape large in the bottom-right corner, cut off by the edge.
 * Blocks are for things you tap or glance at. Charts stay on a plain `Card`, with a `MarkBadge` beside the title.
 */
export function Block({ area, shape, soft, outlined, corner = true, row, fill, width, minHeight, onPress, onLongPress, delayLongPress, label, hint, actions, children }: {
  area: Area;
  /** The corner picture when it is not the area's own shape. `dot`, a thing with no picture, leaves the corner empty. */
  shape?: Shape;
  /** Draw the large shape in the corner. Leave it out (`corner={false}`) for a block that carries a chart or a photo. */
  corner?: boolean;
  /** The paler block, for a guess or a suggestion rather than a fact. */
  soft?: boolean;
  /** An ink outline, so a state such as "running" is not shown by colour alone. */
  outlined?: boolean;
  /** Lay the children side by side. */
  row?: boolean;
  /** Fill the space its parent gives it, as a card in a grid does. */
  fill?: boolean;
  width?: DimensionValue; minHeight?: number;
  onPress?: () => void; onLongPress?: () => void; delayLongPress?: number;
  /** What a screen reader says for a tappable block. Needed whenever `onPress` is given. */
  label?: string; hint?: string;
  /** Offered to a screen reader on the block, for a button inside it or its long press. */
  actions?: (SpokenAction | null | undefined | false)[];
  children: ReactNode;
}) {
  const { radius } = useTheme();
  const color = useColors();
  const { block, shape: shapeColor } = useArea(area, soft);
  const { style: pressed, ...press } = usePress({ fade: 'slight' });
  const inset = outlined ? 0 : OUTLINE;
  const look = { flex: fill ? 1 : undefined, width, minHeight, backgroundColor: block, borderRadius: radius.lg, ...(outlined ? { borderWidth: OUTLINE, borderColor: color.ink } : null),
    paddingVertical: space.md + inset, paddingHorizontal: space.lg + inset, flexDirection: row ? 'row' : 'column', gap: row ? space.lg : space.xs, overflow: 'hidden' } as const;
  const content = (
    <>
      {corner && shape !== 'dot' ? (
        <View pointerEvents="none" style={{ position: 'absolute', right: inset - 14, bottom: inset - 18 }}>
          <Mark area={area} shape={shape} size={92} tint={shapeColor} turn={-8} />
        </View>
      ) : null}
      <OnBlock.Provider value>{children}</OnBlock.Provider>
    </>
  );
  // A block nothing happens on is a plain view: a disabled pressable is read as "dimmed", and on the web it also blocks
  // clicks and keyboard focus on any button or link inside it. With a label it is still read as one item by that label,
  // which can carry figures a narrow block leaves off the screen.
  if (!onPress && !onLongPress) {
    return <View style={look} accessible={label ? true : undefined} accessibilityLabel={label} accessibilityHint={hint} {...spokenActions(actions ?? [])}>{content}</View>;
  }
  return (
    <AnimatedPressable {...press} onPress={onPress} onLongPress={onLongPress} delayLongPress={delayLongPress}
      accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={label} accessibilityHint={hint} {...spokenActions(actions ?? [])}
      style={[look, pressed]}>
      {content}
    </AnimatedPressable>
  );
}

/** A block's first row: the area's shape, the block's name, and room on the right for a small button or an arrow. */
export function BlockTitle({ area, shape, title, right }: { area: Area; shape?: Shape; title: string; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
      <Mark area={area} shape={shape} size={18} />
      <Text variant="section" tone="muted" style={{ flex: 1 }}>{title}</Text>
      {right}
    </View>
  );
}
