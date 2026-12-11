import type { ReactNode } from 'react';
import { Image, Pressable, View, type ImageSourcePropType } from 'react-native';

import { pressFade, rowHeight, space, touch, useArea, useColors, useOptionalArea, useTheme, type Area } from '../theme';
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
  const { type } = useTheme();
  const DOT = 32;
  // A step that wraps keeps its number beside its first line, where reading starts, rather than halfway down.
  const firstLine = Math.max(0, (DOT - type.body.lineHeight) / 2);
  return (
    <Card style={{ gap: space.md }}>
      {steps.map((step, i) => (
        <View key={step} accessible accessibilityLabel={`Step ${i + 1}, ${step}`} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.md }}>
          <View style={{ width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: block, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="bodyStrong">{i + 1}</Text>
          </View>
          <Text style={{ flex: 1, paddingTop: firstLine }}>{step}</Text>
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

/** The space between a tile's edge and its photo. */
const TILE_PHOTO_GAP = space.sm;

/**
 * A large tile. Tiles that act straight away are always filled with their area's block. A tile that is one of a choice
 * (`selected` given) is plain and outlined until chosen, then filled, outlined in ink and ticked, so the choice is never
 * shown by colour alone. With `image` a photo fills the tile's top and the title sits under it, for a grid of things to
 * choose by sight.
 */
export function Tile({ title, subtitle, area, onPress, height = 104, center, fill, selected, image }: {
  title: string; subtitle?: string; area?: Area; onPress: () => void; height?: number; center?: boolean;
  /** Share a row's width equally with sibling tiles. */
  fill?: boolean;
  selected?: boolean;
  /**
   * A photo across the tile's top, with the title under it. Pass null for a tile with no photo yet: it keeps the photo's
   * space, filled quietly, so the tiles of a grid stay the same size.
   */
  image?: ImageSourcePropType | null;
}) {
  const color = useColors();
  const theme = useTheme();
  const { radius } = theme;
  const { block } = useArea(area ?? theme.areaNames[0]!);
  const tint = area ? block : color.surface;
  const choice = selected !== undefined;
  const fillColor = choice && !selected ? color.surface : tint;
  const photo = image !== undefined;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title} accessibilityState={choice ? { selected } : undefined}
      style={({ pressed }) => ({ flex: fill ? 1 : undefined, minHeight: height, backgroundColor: fillColor, borderRadius: radius.md, padding: photo ? TILE_PHOTO_GAP : space.lg, gap: photo ? space.sm : undefined,
        borderWidth: choice ? 2 : 3, borderColor: selected ? color.ink : choice ? color.line : 'transparent',
        justifyContent: photo ? 'flex-start' : center ? 'center' : 'space-between', alignItems: center && !photo ? 'center' : 'stretch', opacity: pressed ? pressFade.slight : 1 })}>
      {photo ? (
        <>
          {/* The fill shows while the photo loads and stays if there is none. Its corner is the tile's less the gap round it. */}
          <View testID="tile-photo-frame" style={{ width: '100%', aspectRatio: 1, borderRadius: Math.max(radius.md - TILE_PHOTO_GAP, 0), overflow: 'hidden', backgroundColor: color.fill }}>
            {image ? <Image testID="tile-photo" source={image} accessible={false} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} /> : null}
            {selected ? (
              // On its own round patch, so the tick reads over any photo.
              <View testID="tile-tick" style={{ position: 'absolute', top: space.sm, right: space.sm, width: 28, height: 28, borderRadius: radius.pill, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="check" size={18} tint={color.ink} />
              </View>
            ) : null}
          </View>
          <View style={{ paddingHorizontal: space.xs, paddingBottom: space.xs, gap: space.xxs, alignItems: center ? 'center' : 'stretch' }}>
            <Text variant="bodyStrong" align={center ? 'center' : undefined}>{title}</Text>
            {subtitle ? <Text variant="secondary" tone="muted" align={center ? 'center' : undefined}>{subtitle}</Text> : null}
          </View>
        </>
      ) : (
        <>
          {selected ? <View style={{ position: 'absolute', top: space.sm, right: space.sm }}><Icon name="check" size={20} tint={color.ink} /></View> : null}
          <Text variant="heading">{title}</Text>
          {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
        </>
      )}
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

/**
 * A dashed, full-width row that invites more: "Add plant" under a list, "Log more" under a grid of blocks. The dashes say
 * nothing is here yet, where a filled row would look like one more entry.
 */
export function MoreButton({ label, onPress, icon = 'plus', accessibilityLabel }: {
  label: string; onPress: () => void;
  /** `more` (three dots) for a row that opens a list to look at, such as "View more", rather than adding something. */
  icon?: 'plus' | 'more';
  /** What a screen reader says, when it should say more than `label`. */
  accessibilityLabel?: string;
}) {
  const { radius } = useTheme();
  const color = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: space.sm,
        borderRadius: radius.lg, borderWidth: 1.5, borderColor: color.line, borderStyle: 'dashed', opacity: pressed ? pressFade.strong : 1 })}>
      <View testID="more-badge" style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: color.primary, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={14} tint={color.onPrimary} />
      </View>
      <Text variant="bodyStrong" style={{ flex: 1 }}>{label}</Text>
    </Pressable>
  );
}

/**
 * A place to go, as a large row on its own surface: a symbol on a round badge, a title, one line on what is there and an
 * arrow. With `area` the badge takes that area's block and the symbol its mark colour, so rows can be told apart at a
 * glance; the title still names each one. Read aloud as the title, then the line.
 */
export function MenuTile({ icon, title, line, onPress, area, hint }: { icon: IconName; title: string; line: string; onPress: () => void; area?: Area; hint?: string }) {
  const { radius } = useTheme();
  const color = useColors();
  const look = useOptionalArea(area);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}. ${line}`} accessibilityHint={hint}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.lg, minHeight: 84, paddingHorizontal: space.lg, paddingVertical: space.md,
        backgroundColor: color.surface, borderRadius: radius.lg, opacity: pressed ? pressFade.light : 1 })}>
      <View testID="menu-badge" style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: look?.block ?? color.fill, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={26} tint={look?.mark ?? color.ink} />
      </View>
      <View style={{ flex: 1, gap: space.xxs }}>
        <Text variant="heading">{title}</Text>
        <Text variant="secondary" tone="muted">{line}</Text>
      </View>
      <Chevron />
    </Pressable>
  );
}
