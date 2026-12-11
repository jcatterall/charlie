import { Children, useRef, useState, type ReactNode } from 'react';
import { Image, Pressable, View, type ImageSourcePropType } from 'react-native';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';

import { duration, pressFade, rowHeight, space, useColors, useOptionalArea, type Area, type Shape, useTheme } from '../theme';
import { Mark, MarkBadge } from './Mark';
import { Chevron, Icon, plainText, Text, type RichText } from './primitives';

/** A label on the left and a value on the right, tappable when `onPress` is given. `detail` is a grey line under the label. */
export function ListRow({ label, value, detail, onPress, children }: { label: RichText; value?: string; detail?: string; onPress?: () => void; children?: ReactNode }) {
  const { radius } = useTheme();
  const color = useColors();
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md,
        minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: space.sm, backgroundColor: color.surface, borderRadius: radius.md, opacity: pressed ? pressFade.light : 1 })}>
      {detail ? (
        <View style={{ flexShrink: 1 }}>
          <Text tone="muted">{label}</Text>
          <Text variant="secondary" tone="muted">{detail}</Text>
        </View>
      ) : <Text tone="muted">{label}</Text>}
      {children ?? <Text variant="bodyStrong" style={{ flexShrink: 1, textAlign: 'right' }}>{value}</Text>}
    </Pressable>
  );
}

/**
 * Rows of a plain list on one rounded card with thin lines between them, like a grouped iOS list. Cards are for mixed
 * content; a list of like rows is one group.
 */
export function ListGroup({ children }: { children: ReactNode }) {
  const { radius } = useTheme();
  const color = useColors();
  return (
    <View style={{ backgroundColor: color.surface, borderRadius: radius.lg, overflow: 'hidden' }}>
      {Children.toArray(children).map((child, i) => (
        <View key={i} style={{ borderTopWidth: i === 0 ? 0 : 1, borderTopColor: color.line }}>{child}</View>
      ))}
    </View>
  );
}

/**
 * One row in a `ListGroup`: an area's badge (or a colour dot, or with `image` a small photo), a title, an optional detail line
 * and value, and an arrow when it opens something. With `onRemove` the row can be swiped left to remove it, and a screen reader gets "Remove" as an action.
 * `trailing` puts a small control, such as a button, at the row's end in place of the value.
 */
export function GroupRow({ title, subtitle, area, shape, tint, image, value, onPress, label, onRemove, chevron = !!onPress, trailing }: {
  /** A string, or `RichText` runs to set a botanical name's genus and species in italic. */
  title: RichText; subtitle?: RichText; area?: Area; tint?: string; value?: string; onPress?: () => void; label?: string;
  /**
   * A small photo of the row's thing, in place of the badge. Pass null for a row with no photo yet: it keeps the photo's
   * space, filled quietly or with the area's block and shape, so the rows of a list stay in line.
   */
  image?: ImageSourcePropType | null;
  /** A picture on the area's badge in place of the area's own shape. */
  shape?: Shape;
  /** The arrow at the row's end. Shown when `onPress` is given; pass false for a row whose tap adds or does something rather than opening a page. */
  chevron?: boolean;
  /** A small control at the row's end in place of `value`, such as `<Button size="sm">`. It is reached separately from the row. */
  trailing?: ReactNode;
  /** Removes the row's item. Show a toast with Undo, so nothing is asked first. A promise that rejects puts the row back. */
  onRemove?: () => void | Promise<unknown>;
}) {
  const color = useColors();
  const row = (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={label ?? plainText(title)}
      accessibilityActions={onRemove ? [{ name: 'remove', label: 'Remove' }] : undefined}
      onAccessibilityAction={onRemove ? (e) => { if (e.nativeEvent.actionName === 'remove') Promise.resolve(onRemove()).catch(() => {}); } : undefined}
      style={({ pressed }) => ({ flex: trailing ? 1 : undefined, flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight,
        paddingLeft: space.lg, paddingRight: trailing ? 0 : space.lg, paddingVertical: space.sm, backgroundColor: pressed ? color.fill : 'transparent' })}>
      {image !== undefined ? <Thumb image={image} area={area} shape={shape} /> : area ? <MarkBadge area={area} shape={shape} /> : tint ? <Dot tint={tint} /> : null}
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{title}</Text>
        {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
      </View>
      {value && !trailing ? <Text tone="muted">{value}</Text> : null}
      {chevron ? <Chevron /> : null}
    </Pressable>
  );
  // The control sits beside the row's own button, not inside it, so each is reached and tapped on its own.
  const whole = trailing ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingRight: space.lg }}>
      {row}
      <View testID="row-trailing">{trailing}</View>
    </View>
  ) : row;
  return onRemove ? <SwipeToRemove onRemove={onRemove}>{whole}</SwipeToRemove> : whole;
}

/**
 * A row that opens more detail under itself, in place, for something most people will not need: the fine print of a
 * setting, the steps behind a figure. It is announced as expanded or collapsed and its arrow turns. The detail fades in
 * quickly; with Reduce Motion on it is simply there. Use it alone or as a row of a `ListGroup`. Leave `open` out to let
 * it keep its own state.
 */
export function Disclosure({ title, detail, children, open, onChange, defaultOpen = false }: {
  title: string;
  /** A grey line under the title, shown open or closed. */
  detail?: string;
  children: ReactNode;
  open?: boolean; onChange?: (open: boolean) => void; defaultOpen?: boolean;
}) {
  const color = useColors();
  const still = useReducedMotion();
  const [own, setOwn] = useState(defaultOpen);
  const shown = open ?? own;
  const toggle = () => { setOwn(!shown); onChange?.(!shown); };
  return (
    <View>
      <Pressable onPress={toggle} accessibilityRole="button" accessibilityLabel={title} accessibilityHint={detail} accessibilityState={{ expanded: shown }}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: space.sm,
          backgroundColor: pressed ? color.fill : 'transparent' })}>
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong">{title}</Text>
          {detail ? <Text variant="secondary" tone="muted">{detail}</Text> : null}
        </View>
        <Chevron direction={shown ? 'up' : 'down'} />
      </Pressable>
      {shown ? (
        <Animated.View testID="disclosure-detail" entering={still ? undefined : FadeIn.duration(duration.quick)} style={{ paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.sm }}>
          {children}
        </Animated.View>
      ) : null}
    </View>
  );
}

/** How far a row must be pulled before letting go removes it; short of this it slides back. */
const SWIPE_AWAY = 120;

/**
 * Lets a row be swiped left to remove it. The row follows the finger over a strip in the danger colour that names the action.
 * With Reduce Motion on it still follows the finger, and settles at once.
 */
function SwipeToRemove({ onRemove, children }: { onRemove: () => void | Promise<unknown>; children: ReactNode }) {
  const color = useColors();
  const swipe = useRef<SwipeableMethods>(null);
  return (
    <Swipeable ref={swipe} testID="swipe-to-remove" friction={1} overshootRight={false} rightThreshold={SWIPE_AWAY}
      onSwipeableOpen={() => { Promise.resolve(onRemove()).catch(() => swipe.current?.close()); }}
      renderRightActions={() => (
        // As wide as the row, so an open row has slid away whole.
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={{ width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: space.sm, paddingHorizontal: space.lg, backgroundColor: color.danger }}>
          <Icon name="trash" size={18} tint={color.surface} />
          <Text variant="bodyStrong" style={{ color: color.surface }}>Remove</Text>
        </View>
      )}>
      {/* Opaque, so the strip shows only where the row has moved off it. */}
      <View style={{ backgroundColor: color.surface }}>{children}</View>
    </Swipeable>
  );
}

const THUMB = 44;

/** A row's photo. The placeholder is drawn behind it, so it shows while the photo loads and stays if it fails. */
function Thumb({ image, area, shape }: { image: ImageSourcePropType | null; area?: Area; shape?: Shape }) {
  const { radius } = useTheme();
  const color = useColors();
  const look = useOptionalArea(area);
  return (
    <View testID="row-thumb" style={{ width: THUMB, height: THUMB, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: look?.block ?? color.fill, alignItems: 'center', justifyContent: 'center' }}>
      {area ? <Mark area={area} shape={shape} size={26} /> : null}
      {image ? <Image testID="row-image" source={image} accessible={false} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width: THUMB, height: THUMB }} /> : null}
    </View>
  );
}

function Dot({ tint, size = 10 }: { tint: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: tint }} />;
}
