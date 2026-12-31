import type { ReactNode } from 'react';
import { Image, Platform, Pressable, View, type ImageSourcePropType } from 'react-native';

import { pressFade, rowHeight, space, touch, useArea, useColors, useOptionalArea, useTheme, type Area } from '../theme';
import { ArrowAtEdge } from './edge';
import { ListGroup } from './lists';
import { Mark } from './Mark';
import { AnimatedPressable, usePress } from './press';
import { Card, Chevron, Icon, Text, useOneLine, type IconName } from './primitives';
import { ariaOnWeb } from './web';

/** One quiet line with an icon, or with `area` that area's shape. Tapping it goes to the thing it names. */
export function IconLine({ icon, area, text, onPress, label }: { icon?: IconName; area?: Area; text: string; onPress?: () => void; label?: string }) {
  const look = { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 32 } as const;
  const content = (
    <>
      {area ? <Mark area={area} size={16} /> : icon ? <Icon name={icon} size={16} /> : null}
      <Text variant="secondary" tone="muted" style={{ flex: 1 }}>{text}</Text>
      {onPress ? <ArrowAtEdge size={14}><Chevron size={14} /></ArrowAtEdge> : null}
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

/**
 * Android measures the baseline of a line that may shrink in a box rounded to its own line height, finds it a hair too tall at some text
 * sizes, and shrinks it as far as it goes: the label then sits below its figure. Without a line height of its own it
 * has room to fit. Any width left over goes before the label, so it stays beside its figure.
 */
const freeHeight = () => (Platform.OS === 'android' ? { lineHeight: undefined, textAlign: 'right' } as const : null);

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
        <Text variant="caption" tone="muted" {...fit} style={{ flexShrink: 1, ...(fit ? freeHeight() : null) }}>{label}</Text>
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
export function Tile({ title, subtitle, area, onPress, height = 104, center, fill, selected, image, art, label, quiet }: {
  title: string; subtitle?: string; area?: Area; onPress: () => void; height?: number; center?: boolean;
  /** Share a row's width equally with sibling tiles. */
  fill?: boolean;
  selected?: boolean;
  /**
   * A photo across the tile's top, with the title under it. Pass null for a tile with no photo yet: it keeps the photo's
   * space, filled quietly, so the tiles of a grid stay the same size.
   */
  image?: ImageSourcePropType | null;
  /** A small drawing over the title, which is then in small type, for several short tiles in a row. */
  art?: ReactNode;
  /** What a screen reader says in place of the title, where the title alone does not say what it is of. */
  label?: string;
  /** The choice that is seldom made: small type, with nothing behind it until it is chosen. */
  quiet?: boolean;
}) {
  const color = useColors();
  const theme = useTheme();
  const { radius } = theme;
  const { block } = useArea(area ?? theme.areaNames[0]!);
  const tint = area ? block : color.surface;
  const choice = selected !== undefined;
  const fillColor = choice && !selected ? (quiet ? 'transparent' : color.surface) : tint;
  const small = !!art || !!quiet;
  const photo = image !== undefined;
  const { style: pressed, ...press } = usePress({ fade: 'slight' });
  return (
    <AnimatedPressable {...press} onPress={onPress} accessibilityRole="button" accessibilityLabel={label ?? [title, subtitle].filter(Boolean).join(', ')} accessibilityState={choice ? { selected } : undefined} {...(choice ? ariaOnWeb({ pressed: !!selected }) : null)}
      style={[{ flex: fill ? 1 : undefined, minHeight: height, backgroundColor: fillColor, borderRadius: radius.md, padding: photo ? TILE_PHOTO_GAP : small ? space.sm : space.lg, gap: photo ? space.sm : art ? space.xxs : undefined,
        borderWidth: choice ? 2 : 3, borderColor: selected ? color.ink : choice ? color.outline : 'transparent',
        justifyContent: photo ? 'flex-start' : center ? 'center' : 'space-between', alignItems: center && !photo ? 'center' : 'stretch' }, pressed]}>
      {photo ? (
        <>
          {/* The fill shows while the photo loads and stays if there is none. Its corner is the tile's less the gap round it. */}
          <View testID="tile-photo-frame" style={{ width: '100%', aspectRatio: 1, borderRadius: Math.max(radius.md - TILE_PHOTO_GAP, 0), overflow: 'hidden', backgroundColor: color.fill }}>
            {image ? <Image testID="tile-photo" source={image} accessible={false} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} /> : null}
          </View>
          <View style={{ paddingHorizontal: space.xs, paddingBottom: space.xs, gap: space.xxs, alignItems: center ? 'center' : 'stretch' }}>
            <Text variant="bodyStrong" align={center ? 'center' : undefined}>{title}</Text>
            {subtitle ? <Text variant="secondary" tone="muted" align={center ? 'center' : undefined}>{subtitle}</Text> : null}
          </View>
        </>
      ) : (
        <>
          {art}
          <Text variant={small ? 'bodyStrong' : 'heading'} align={small ? 'center' : undefined}>{title}</Text>
          {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
        </>
      )}
      {selected ? <TileTick /> : null}
    </AnimatedPressable>
  );
}

const TICK = 24;

/** The mark of a chosen tile: an ink badge that sits on the tile's corner, part of its outline, so it never covers a long title or a photo. */
function TileTick() {
  const color = useColors();
  const { radius } = useTheme();
  return (
    <View testID="tile-tick" pointerEvents="none" style={{ position: 'absolute', top: -space.sm, right: -space.sm, width: TICK, height: TICK, borderRadius: radius.pill, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="tick" size={14} tint={color.surface} />
    </View>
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
          <Pressable key={v} onPress={() => onChange(v)} accessibilityRole="radio" accessibilityState={{ checked: on }} {...ariaOnWeb({ checked: on })}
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
  const { style: pressed, ...press } = usePress({ fade: 'strong' });
  return (
    <AnimatedPressable {...press} onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: space.sm,
        borderRadius: radius.lg, borderWidth: 1.5, borderColor: color.outline, borderStyle: 'dashed' }, pressed]}>
      <View testID="more-badge" style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: color.primary, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={14} tint={color.onPrimary} />
      </View>
      <Text variant="bodyStrong" style={{ flex: 1 }}>{label}</Text>
    </AnimatedPressable>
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
  const { style: pressed, ...press } = usePress();
  return (
    <AnimatedPressable {...press} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}. ${line}`} accessibilityHint={hint}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: space.lg, minHeight: 84, paddingHorizontal: space.lg, paddingVertical: space.md,
        backgroundColor: color.surface, borderRadius: radius.lg }, pressed]}>
      <View testID="menu-badge" style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: look?.block ?? color.fill, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={26} tint={look?.mark ?? color.ink} />
      </View>
      <View style={{ flex: 1, gap: space.xxs }}>
        <Text variant="heading">{title}</Text>
        <Text variant="secondary" tone="muted">{line}</Text>
      </View>
      <ArrowAtEdge><Chevron /></ArrowAtEdge>
    </AnimatedPressable>
  );
}
