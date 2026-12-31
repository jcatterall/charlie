import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Children, isValidElement, useContext, useEffect, useId, useImperativeHandle, useRef, useState, type ComponentRef, type ReactNode, type Ref, type RefObject } from 'react';
import { ActivityIndicator, AppState, InputAccessoryView, Keyboard, Platform, Pressable, ScrollView, Text as RNText, TextInput, View, useWindowDimensions, type StyleProp, type TextInputProps, type TextProps, type ViewInstance, type ViewProps, type ViewStyle, type LayoutRectangle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { useAfterTyping } from './afterTyping';
import { announce, useSayChange } from './announce';
import { AnimatedPressable, usePress } from './press';
import { Reveal } from './Reveal';
import { unsplit } from './unsplit';
import { ariaOnWeb, useHydrated } from './web';
import { controlSize, duration, italicStyle, OnBlock, pressFade, rowHeight, SheetArea, space, spring, textStyle, touch, useColors, useOptionalArea, useRaised, useStill, useTheme, type Area, type Palette, type Space, type TextWeight, type Tone, type TypeVariant, type ElevationName } from '../theme';

/**
 * Spread onto a line of text on a card of fixed height: it stays on one line and shrinks to fit, so the card never grows and
 * no word is cut off. Write the line short enough to fit at full size on most phones; the shrinking is for narrow ones.
 */
export const oneLine = { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.7 } as const;

/** A piece of a line of text, set in italic when `italic` is true, as a plant's genus and species are. */
export type TextRun = { text: string; italic?: boolean };

/**
 * A line of text: a plain string, or runs, some of them italic. A botanical name is
 * `[{ text: 'Rosa', italic: true }, { text: " 'Compassion'" }]`: the cultivar, in quotes, stays upright.
 */
export type RichText = string | readonly TextRun[];

/** The words of a line with the italic dropped, for a screen reader's label or a search. */
export function plainText(value: RichText): string {
  return typeof value === 'string' ? value : value.map((run) => run.text).join('');
}

function isRuns(value: unknown): value is readonly TextRun[] {
  return Array.isArray(value) && value.length > 0
    && value.every((run) => run !== null && typeof run === 'object' && !isValidElement(run) && typeof (run as TextRun).text === 'string');
}

const unsplitWithin = (node: ReactNode) => (typeof node === 'string' ? unsplit(node) : Array.isArray(node) ? Children.map(node, (part: ReactNode) => (typeof part === 'string' ? unsplit(part) : part)) : node);

/**
 * All text. A length of time, such as "14h 37m", stays on one line wherever the words round it wrap. `weight` makes it bolder or lighter within the variant's own typeface; never set a font weight in a style.
 * Its children may be `RichText` runs, whose italic ones take the italic file for the line's weight.
 */
export function Text({ variant = 'body', tone = 'ink', weight, align, style, children, ...rest }: Omit<TextProps, 'children'> & {
  variant?: TypeVariant; tone?: Tone; weight?: TextWeight; align?: 'left' | 'center' | 'right'; children?: ReactNode | RichText; ref?: Ref<ComponentRef<typeof RNText>>;
}) {
  const color = useColors();
  const { fonts, type } = useTheme();
  const onBlock = useContext(OnBlock);
  // Each run is a span inside the one line, so it wraps, counts toward numberOfLines and is read aloud as one piece of text.
  const content = isRuns(children)
    ? children.map((run, i) => run.italic ? <RNText key={i} style={italicStyle(variant, weight, fonts, type)}>{unsplit(run.text)}</RNText> : unsplit(run.text))
    : unsplitWithin(children as ReactNode);
  return <RNText {...rest} style={[textStyle(variant, weight, fonts, type), { color: color[tone === 'muted' && onBlock ? 'onBlockMuted' : tone] }, align && { textAlign: align }, style]}>{content}</RNText>;
}

/** A vertical stack with even gaps. `grow` fills the height it is given, so a `Grow` inside can push what follows to the bottom. */
export function Stack({ gap = 'md', align, grow, style, children }: { gap?: Space; align?: ViewStyle['alignItems']; grow?: boolean; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return <View style={[{ gap: space[gap], alignItems: align, flexGrow: grow ? 1 : undefined }, style]}>{children}</View>;
}

/** A horizontal row with even gaps. */
export function Row({ gap = 'md', align = 'center', wrap, style, children }: { gap?: Space; align?: ViewStyle['alignItems']; wrap?: boolean; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return <View style={[{ flexDirection: 'row', alignItems: align, gap: space[gap], flexWrap: wrap ? 'wrap' : 'nowrap' }, style]}>{children}</View>;
}

/** Takes the rest of the width in a `Row`, for example a field beside a button. */
export function Grow({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1 }}>{children}</View>;
}

/** The quiet line under a control or in a section that says what it does or what follows from it: "Changes are kept on this phone." */
export function Hint({ children, align }: { children: ReactNode; align?: 'left' | 'center' }) {
  return <Text variant="secondary" tone="muted" align={align}>{children}</Text>;
}

/**
 * A plain surface for mixed content. Tappable when `onPress` is given, and then it needs a `label`. Other view props, such as
 * `testID`, `onLayout` or accessibility props, and a `ref` pass through to its view.
 */
export function Card({ children, onPress, style, label, hint, center, fill, padded = true, tone = 'surface', outlined, elevation: step = 'card', ref, ...rest }: Omit<ViewProps, 'style' | 'children'> & {
  children?: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; label?: string; hint?: string;
  /** Fill the space its parent gives it, as a card in a grid does. */
  fill?: boolean;
  /** Centre the content, for a single standout value. */
  center?: boolean;
  /** The space inside the edge. Turn it off for a card whose content runs to its edges, such as a photo or a list. */
  padded?: boolean;
  /** `surface` stands apart from the page; `fill` is a quieter panel in the page's own tones. */
  tone?: 'surface' | 'fill';
  /** A hairline round the edge, for something set aside or already dealt with. */
  outlined?: boolean;
  /** How far the card stands off the page: the theme's `card` step unless told otherwise. */
  elevation?: ElevationName;
  ref?: Ref<ViewInstance>;
}) {
  const color = useColors();
  const { radius, elevation } = useTheme();
  const { style: pressed, ...press } = usePress();
  const body = [
    { backgroundColor: color[tone], borderRadius: radius.lg }, padded && { padding: space.lg }, outlined && { borderWidth: 1, borderColor: color.line },
    elevation[step], fill && { flex: 1 }, center && { alignItems: 'center' as const, gap: space.xs }, style,
  ];
  if (!onPress) return <View {...rest} ref={ref} style={body}>{children}</View>;
  return (
    <AnimatedPressable {...rest} {...press} ref={ref} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} style={[body, pressed]}>
      {children}
    </AnimatedPressable>
  );
}

/**
 * `primary` is the one main action on a screen; `secondary` sits beside it; `quiet` is a text button in the accent colour.
 * `danger` is a quiet red button at the foot of a form; `remove` is the same on a fill, where nothing else on the page looks like a button; `destructive` is the filled red answer to a question such as "Delete?".
 */
export type ButtonKind = 'primary' | 'secondary' | 'quiet' | 'danger' | 'remove' | 'destructive' | 'ok' | 'warn';
const buttonColors = (color: Palette): Record<ButtonKind, { bg: string; fg: string }> => ({
  primary: { bg: color.primary, fg: color.onPrimary },
  secondary: { bg: color.fill, fg: color.ink },
  quiet: { bg: 'transparent', fg: color.accent },
  danger: { bg: 'transparent', fg: color.danger },
  remove: { bg: color.fill, fg: color.danger },
  destructive: { bg: color.danger, fg: color.onPrimary },
  ok: { bg: color.okButton, fg: color.onOkButton },
  warn: { bg: color.warn, fg: color.onPrimary },
});

const noop = () => {};

/** Across a button that is an icon alone. Its touch area is larger. */
const ROUND = 44;

/**
 * A pill button. Name it for what it does, in two or three words: "Save entry", "Delete entry". `icon` sits before the label,
 * in the label's colour, and is never read aloud: the label says it. While `loading` it shows a spinner where its words were,
 * keeps its size, does nothing when tapped and is announced as busy.
 */
export function Button({ label, onPress, onLongPress, kind = 'primary', size = 'md', disabled, loading, accessibilityLabel, icon, iconOnly = false }: {
  label: string; onPress: () => void; onLongPress?: () => void; kind?: ButtonKind; size?: 'md' | 'sm'; disabled?: boolean; accessibilityLabel?: string; icon?: IconName;
  /** Draws a small round button with its icon alone, for the one plain job of each row in a list, such as a tick. The label is still read aloud. */
  iconOnly?: boolean;
  /** The button's action is under way, such as a save that has been sent. */
  loading?: boolean;
}) {
  const { radius } = useTheme();
  const color = useColors();
  const raised = useRaised();
  const onBlock = useContext(OnBlock);
  const { bg, fg } = buttonColors(color)[kind];
  const small = size === 'sm';
  const { style: pressed, ...press } = usePress({ rest: disabled ? 0.4 : 1 });
  const go = useAfterTyping(onPress);
  return (
    // At work it takes a tap and does nothing with it. Switched off, it would let the second tap of a double tap through to the row or card it is on.
    <AnimatedPressable {...press} onPress={loading ? noop : go} onLongPress={loading ? noop : onLongPress} disabled={disabled || undefined} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
      // Always both: Android goes on saying "busy" when a state it was given is taken away again.
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }} {...ariaOnWeb({ busy: !!loading })} hitSlop={small || iconOnly ? 6 : 0}
      style={[{
        // A quiet fill on a block of colour, or on a panel in the same fill, would not read as a button.
        backgroundColor: (kind === 'secondary' || kind === 'remove') && onBlock ? raised : bg, borderRadius: radius.pill, minHeight: iconOnly ? ROUND : small ? 40 : 54, minWidth: iconOnly ? ROUND : small ? 72 : undefined,
        paddingHorizontal: iconOnly ? 0 : small ? space.lg : space.xl, flexDirection: 'row', gap: space.xs, alignItems: 'center', justifyContent: 'center',
      }, pressed]}>
      {/* The icon and words stay in place, unseen, so the button keeps its width while the spinner stands in for them. */}
      {icon ? (loading ? <View style={{ opacity: 0 }}><Icon name={icon} size={small ? 16 : 18} tint={fg} /></View> : <Icon name={icon} size={small ? 16 : 18} tint={fg} />) : null}
      {iconOnly ? null : <Text variant={small ? 'secondary' : 'bodyStrong'} weight="700" align="center" style={[{ color: fg, flexShrink: 1 }, loading && { opacity: 0 }]}>{label}</Text>}
      {loading ? (
        <View testID="button-spinner" pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' }}>
          <Spinner tint={fg} />
        </View>
      ) : null}
    </AnimatedPressable>
  );
}

/** A thin rule with a short word in the middle, such as "or" between two ways to do one thing. */
export function Divider({ label }: { label?: string }) {
  const color = useColors();
  const rule = { flex: 1, height: 1, backgroundColor: color.line };
  if (!label) return <View testID="divider" style={rule} />;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <View style={rule} />
      <Text variant="secondary" tone="muted">{label}</Text>
      <View style={rule} />
    </View>
  );
}

/** The phone's own chevron, used for every "go" and "back" arrow so they all look and size the same. */
export function Chevron({ direction = 'right', ...look }: { direction?: 'left' | 'right' | 'down' | 'up'; size?: number; tint?: string }) {
  return <ChevronGlyph direction={direction} testID={`chevron-${direction}`} {...look} />;
}

/** The arrow of a row that opens under itself: down when closed, turning to point up as it opens. With Reduce Motion on it is turned at once. */
export function TurningChevron({ open, ...look }: { open: boolean; size?: number; tint?: string }) {
  const still = useStill();
  const turn = useSharedValue(open ? 180 : 0);
  useEffect(() => {
    const to = open ? 180 : 0;
    turn.set(still ? to : withTiming(to, { duration: duration.quick }));
  }, [open, still, turn]);
  const turned = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  return <Animated.View testID="chevron-turn" style={turned}><ChevronGlyph direction="down" testID={open ? 'chevron-up' : 'chevron-down'} {...look} /></Animated.View>;
}

/**
 * A symbol at the size asked for, whatever the phone's text size. Android draws one as a letter, which grew with the text inside a box
 * that did not and was cut off, so there it is asked for that much smaller and kept in the middle of its box.
 */
function Glyph({ size, ...symbol }: SymbolViewProps & { size: number }) {
  const { fontScale } = useWindowDimensions();
  if (Platform.OS !== 'android') return <SymbolView {...symbol} size={size} />;
  return <SymbolView {...symbol} size={size / (fontScale || 1)} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} />;
}

function ChevronGlyph({ direction, testID, size = 18, tint }: { direction: 'left' | 'right' | 'down' | 'up'; testID: string; size?: number; tint?: string }) {
  const color = useColors();
  // Material names its up and down chevrons differently from its left and right ones.
  const material = direction === 'up' || direction === 'down' ? `keyboard_arrow_${direction}` : `chevron_${direction}`;
  return (
    <Glyph testID={testID} name={{ ios: `chevron.${direction}`, android: material, web: material } as never}
      // Material's chevron sits small inside its box, so Android and web draw it a little larger to match the iPhone one.
      size={Platform.OS === 'ios' ? size : Math.round(size * 1.35)} tintColor={tint ?? color.subtle} weight={Platform.OS === 'ios' ? 'semibold' : undefined} />
  );
}

/**
 * One symbol per idea, chosen to look alike on both phones: SF Symbols on iPhone, Material Symbols on Android and the web.
 * Outlined on both, because Android's Material Symbols font has no filled glyphs. Play, pause and stop are the exception:
 * `Icon` draws them solid from plain shapes.
 */
export const ICONS = {
  plus: { ios: 'plus', android: 'add' },
  close: { ios: 'xmark', android: 'close' },
  check: { ios: 'checkmark.circle', android: 'check_circle' },
  tick: { ios: 'checkmark', android: 'check' },
  minus: { ios: 'minus', android: 'remove' },
  trash: { ios: 'trash', android: 'delete' },
  alert: { ios: 'exclamationmark.circle', android: 'error' },
  edit: { ios: 'pencil', android: 'edit' },
  search: { ios: 'magnifyingglass', android: 'search' },
  settings: { ios: 'gearshape', android: 'settings' },
  share: { ios: 'square.and.arrow.up', android: 'share' },
  info: { ios: 'info.circle', android: 'info' },
  bell: { ios: 'bell', android: 'notifications' },
  filter: { ios: 'line.3.horizontal.decrease', android: 'filter_list' },
  more: { ios: 'ellipsis', android: 'more_horiz' },
  camera: { ios: 'camera', android: 'photo_camera' },
  photo: { ios: 'photo', android: 'image' },
  link: { ios: 'link', android: 'link' },
  lock: { ios: 'lock', android: 'lock' },
  resize: { ios: 'arrow.up.left.and.arrow.down.right', android: 'open_in_full' },
  profile: { ios: 'person.crop.circle', android: 'account_circle' },
  calendar: { ios: 'calendar', android: 'calendar_month' },
  clock: { ios: 'clock', android: 'schedule' },
  timeline: { ios: 'clock', android: 'schedule' },
  timer: { ios: 'stopwatch', android: 'timer' },
  history: { ios: 'clock.arrow.circlepath', android: 'history' },
  chart: { ios: 'chart.bar', android: 'bar_chart' },
  checklist: { ios: 'checklist', android: 'checklist' },
  note: { ios: 'note.text', android: 'description' },
  /** On a row or card that can be dragged into order. */
  grip: { ios: 'line.3.horizontal', android: 'drag_handle' },
  up: { ios: 'arrow.up', android: 'arrow_upward' },
  down: { ios: 'arrow.down', android: 'arrow_downward' },
  same: { ios: 'equal', android: 'equal' },
  play: { ios: 'play.fill', android: 'play_arrow' },
  pause: { ios: 'pause.fill', android: 'pause' },
  stop: { ios: 'stop.fill', android: 'stop' },
  sun: { ios: 'sun.max', android: 'sunny' },
  skip: { ios: 'forward.end', android: 'skip_next' },
  undo: { ios: 'arrow.uturn.backward', android: 'undo' },
  offline: { ios: 'wifi.slash', android: 'wifi_off' },
  cloudOff: { ios: 'icloud.slash', android: 'cloud_off' },
  warning: { ios: 'exclamationmark.triangle', android: 'warning' },
} as const;
export type IconName = keyof typeof ICONS;

/**
 * Play, pause and stop, drawn solid from plain shapes so they are the same on both phones: Android's symbol font has only thin
 * outlines of them, which were faint inside a button.
 */
function TimerGlyph({ name, size, tint }: { name: 'play' | 'pause' | 'stop'; size: number; tint: string }) {
  const box = { width: size, height: size, alignItems: 'center', justifyContent: 'center' } as const;
  const hidden = { testID: `icon-${name}`, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
  if (name === 'stop') return <View {...hidden} style={box}><View style={{ width: size * 0.74, height: size * 0.74, borderRadius: size * 0.14, backgroundColor: tint }} /></View>;
  if (name === 'pause') {
    const bar = { width: size * 0.26, height: size * 0.8, borderRadius: size * 0.08, backgroundColor: tint };
    return <View {...hidden} style={{ ...box, flexDirection: 'row', gap: size * 0.2 }}><View style={bar} /><View style={bar} /></View>;
  }
  // A triangle from three borders, nudged right so it looks centred.
  return (
    <View {...hidden} style={box}>
      <View style={{ width: 0, height: 0, marginLeft: size * 0.14, borderLeftWidth: size * 0.76, borderLeftColor: tint,
        borderTopWidth: size * 0.44, borderTopColor: 'transparent', borderBottomWidth: size * 0.44, borderBottomColor: 'transparent' }} />
    </View>
  );
}

/** A small picture for an action or a direction. It is decorative: put the meaning in words or a label beside it. */
export function Icon({ name, size = 18, tint }: { name: IconName; size?: number; tint?: string }) {
  const color = useColors();
  if (name === 'play' || name === 'pause' || name === 'stop') return <TimerGlyph name={name} size={size} tint={tint ?? color.muted} />;
  const symbol = ICONS[name];
  // A name from an older version or a typo draws nothing rather than taking the whole screen down.
  if (!symbol) {
    if (typeof __DEV__ !== 'undefined' && __DEV__) console.warn(`charlie: there is no icon "${String(name)}". See the Icon names in docs/components/buttons.md.`);
    return null;
  }
  return <Glyph testID={`icon-${name}`} name={{ ios: symbol.ios, android: symbol.android, web: symbol.android } as never} size={size} tintColor={tint ?? color.muted} />;
}

/** A round button that shows only a picture, so its `label` is what a screen reader says: "Close", never "X". */
export function IconButton({ icon, onPress, label }: { icon: IconName | Exclude<ReactNode, string>; onPress: () => void; label: string }) {
  const { radius } = useTheme();
  const color = useColors();
  const raised = useRaised();
  const onBlock = useContext(OnBlock);
  const { style: pressed, ...press } = usePress({ fade: 'medium' });
  return (
    <AnimatedPressable {...press} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={8}
      style={[{ width: controlSize, height: controlSize, borderRadius: radius.pill, backgroundColor: onBlock ? raised : color.fill, alignItems: 'center', justifyContent: 'center' }, pressed]}>
      {typeof icon === 'string' ? <Icon name={icon as IconName} size={16} tint={color.ink} /> : icon}
    </AnimatedPressable>
  );
}

/**
 * The one look of a chosen chip, segment or weekday: filled in `primary` on a page, and on a sheet with an area filled in that
 * area's colour, outlined in ink and set bolder, so the choice is never shown by a tint alone.
 */
export function useChosen(area?: Area): { fill: string; line: string; text: string; onArea: boolean } {
  const color = useColors();
  const sheet = useContext(SheetArea);
  const look = useOptionalArea(area ?? sheet);
  return look ? { fill: look.block, line: color.ink, text: color.ink, onArea: true } : { fill: color.primary, line: color.primary, text: color.onPrimary, onArea: false };
}

/**
 * One choice among a few, in the one chosen look (`useChosen`). `accessibilityLabel` names a chip whose word alone is
 * ambiguous, such as "Large" in two rows of chips.
 */
export function Chip({ label, selected, onPress, accessibilityLabel }: { label: string; selected?: boolean; onPress: () => void; accessibilityLabel?: string }) {
  const { radius } = useTheme();
  const color = useColors();
  const chosen = useChosen();
  const { style: pressed, ...press } = usePress();
  return (
    <AnimatedPressable {...press} onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{ selected: !!selected }} {...ariaOnWeb({ pressed: !!selected })} hitSlop={(touch - controlSize) / 2}
      style={[{ minHeight: controlSize, paddingHorizontal: space.lg, borderRadius: radius.pill, justifyContent: 'center',
        borderWidth: 1.5, borderColor: selected ? chosen.line : color.outline, backgroundColor: selected ? chosen.fill : color.surface }, pressed]}>
      <Text variant="section" weight={selected && chosen.onArea ? '700' : undefined} style={{ color: selected ? chosen.text : color.ink }}>{label}</Text>
    </AnimatedPressable>
  );
}

/**
 * Chips that wrap onto more rows, or with `scroll`, stay on one row that scrolls sideways. The scrolling row runs to the
 * screen's edges, so a chip cut off at the edge shows there are more.
 */
export function ChipGroup({ children, scroll }: { children: ReactNode; scroll?: boolean }) {
  return scroll ? <ChipRow>{children}</ChipRow> : <Row gap="sm" wrap>{children}</Row>;
}

/** How much of the chip beside the chosen one stays in sight, so the row still shows that there are more. */
const PEEK = 3 * space.lg;
/** How far a chip's tap area reaches above and below it. */
const CHIP_SLOP = (touch - controlSize) / 2;

function ChipRow({ children }: { children: ReactNode }) {
  const row = useRef<ComponentRef<typeof ScrollView>>(null);
  const boxes = useRef<Record<string, { x: number; width: number }>>({});
  const at = useRef(0);
  const wide = useRef(0);
  const still = useStill();
  const chips = Children.toArray(children).map((chip, i) => ({ chip, key: isValidElement(chip) && chip.key != null ? String(chip.key) : String(i) }));
  const chosen = chips.find(({ chip }) => isValidElement<{ selected?: boolean }>(chip) && chip.props.selected)?.key;

  const show = (animated: boolean) => {
    const box = chosen == null ? undefined : boxes.current[chosen];
    if (!box || !wide.current) return;
    const left = box.x - PEEK, right = box.x + box.width + PEEK - wide.current;
    const to = at.current > left ? Math.max(0, left) : at.current < right ? right : at.current;
    if (to !== at.current) row.current?.scrollTo({ x: to, animated });
  };
  const latest = useRef(show);
  useEffect(() => { latest.current = show; });
  useEffect(() => latest.current(!still), [chosen, still]);

  return (
    <ScrollView ref={row} horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" testID="chip-scroll" style={{ marginHorizontal: -space.lg, flexGrow: 0 }}
      scrollEventThrottle={32} onScroll={(e) => { at.current = e.nativeEvent.contentOffset.x; }}
      onLayout={(e) => { wide.current = e.nativeEvent.layout.width; latest.current(false); }}
      // As tall as a chip's tap area: a scrolling row cuts touches off at its edge, so the 4 points above and below a chip must lie inside it.
      contentContainerStyle={{ paddingHorizontal: space.lg, paddingVertical: CHIP_SLOP, gap: space.sm, alignItems: 'center' }}>
      {chips.map(({ chip, key }) => (
        <View key={key} style={{ paddingVertical: CHIP_SLOP, marginVertical: -CHIP_SLOP }}
          onLayout={({ nativeEvent: { layout } }) => { boxes.current[key] = layout; if (key === chosen) latest.current(false); }}>
          {chip}
        </View>
      ))}
    </ScrollView>
  );
}

/** Text this many times its normal size or more stacks what normally sits side by side, because side by side it breaks mid-word. */
export const STACK_SCALE = 1.6;

/**
 * The phone's text size as a multiple of the usual one, for a shape drawn round text that has to grow with it. `cap` holds it
 * for a shape with only so much room; give the text inside the same cap as `maxFontSizeMultiplier`, so it always fits.
 */
export function useTextScale(cap = Infinity): number {
  return Math.min(useWindowDimensions().fontScale || 1, cap);
}

/** True at the largest text sizes, where a `Segmented` control and a `ListRow` stack their parts. */
export function useStacked() {
  return (useWindowDimensions().fontScale || 1) >= STACK_SCALE;
}

/**
 * `oneLine` for a card's figure or line, at usual text sizes only. At the largest sizes a line that may shrink to 0.7 still
 * does not fit a card and would be cut off, so there it wraps and the card grows.
 */
export function useOneLine() {
  return useStacked() ? null : oneLine;
}

/** The track's padding around its segments, which is also how far a segment's tap area reaches past its drawn edge. */
const SEGMENT_PAD = (touch - controlSize) / 2;

/**
 * Two to four views of one thing, side by side. The chosen one takes the one chosen look (`useChosen`) and a bolder label, and
 * the fill slides from the last choice to the new one; with Reduce Motion on it is simply there.
 * At the largest text sizes the segments stack, each a full 48 points high.
 */
export function Segmented<T extends string>({ options, value, onChange, areas }: {
  options: [T, string][]; value: T; onChange: (v: T) => void;
  /** The area a view belongs to, whose colour it takes while chosen. A view with none keeps the usual look. */
  areas?: Partial<Record<T, Area>>;
}) {
  const { radius } = useTheme();
  const color = useColors();
  const stacked = useStacked();
  const still = useStill();
  // Until every segment has said where it is, the chosen one draws its own fill, so the choice shows from the first frame.
  const [boxes, setBoxes] = useState<Record<string, LayoutRectangle>>({});
  const box = boxes[value];
  const slides = !still && options.every(([v]) => boxes[v]);
  return (
    <View testID={stacked ? 'segmented-stacked' : 'segmented'} accessibilityRole="tablist"
      style={{ flexDirection: stacked ? 'column' : 'row', backgroundColor: color.fill, borderRadius: stacked ? radius.lg : radius.pill, padding: SEGMENT_PAD }}>
      {slides && box ? <SegmentFill box={box} value={value} area={areas?.[value]} /> : null}
      {options.map(([v, label]) => (
        <Segment key={v} label={label} area={areas?.[v]} selected={v === value} filled={v === value && !slides} stacked={stacked} onPress={() => onChange(v)}
          onBox={(at) => setBoxes((all) => ({ ...all, [v]: at }))} />
      ))}
    </View>
  );
}

/** The chosen segment's fill, drawn behind the labels. It slides only when the choice changes, never when the track is laid out afresh. */
function SegmentFill({ box, value, area }: { box: LayoutRectangle; value: string; area?: Area }) {
  const { radius } = useTheme();
  const chosen = useChosen(area);
  const x = useSharedValue(box.x);
  const y = useSharedValue(box.y);
  const last = useRef(value);
  useEffect(() => {
    const moved = last.current !== value;
    last.current = value;
    x.set(moved ? withSpring(box.x, spring.move) : box.x);
    y.set(moved ? withSpring(box.y, spring.move) : box.y);
  }, [x, y, box.x, box.y, value]);
  const at = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { translateY: y.get() }] }));
  return (
    <Animated.View testID="segment-fill" pointerEvents="none"
      style={[{ position: 'absolute', left: 0, top: 0, width: box.width, height: box.height, borderRadius: radius.pill, borderWidth: 1.5, borderColor: chosen.line, backgroundColor: chosen.fill }, at]} />
  );
}

function Segment({ label, area, selected, filled, stacked, onPress, onBox }: {
  label: string; area?: Area; selected: boolean; stacked: boolean; onPress: () => void; onBox: (box: LayoutRectangle) => void;
  /** Draws its own fill, until the sliding one knows where to be. */
  filled: boolean;
}) {
  const { radius } = useTheme();
  const color = useColors();
  const chosen = useChosen(area);
  const { style: pressed, ...press } = usePress({ fade: 'strong', shrink: false });
  return (
    // Side by side, a segment is drawn 40 high and tapped across the track's full 48. Stacked, each is 48 high itself, so no two tap areas overlap.
    <AnimatedPressable {...press} onLayout={(e) => onBox(e.nativeEvent.layout)} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected }} {...ariaOnWeb({ selected })} hitSlop={stacked ? undefined : { top: SEGMENT_PAD, bottom: SEGMENT_PAD }}
      style={[{ flex: stacked ? undefined : 1, minHeight: stacked ? touch : controlSize, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.sm, borderRadius: radius.pill,
        borderWidth: 1.5, borderColor: filled ? chosen.line : 'transparent', backgroundColor: filled ? chosen.fill : 'transparent' }, pressed]}>
      <Text variant="secondary" align="center" weight={selected ? '700' : '500'} {...(stacked ? null : oneLine)} style={{ color: selected ? chosen.text : color.muted }}>{label}</Text>
    </AnimatedPressable>
  );
}

/** What a stepper's figure says aloud, and what is announced after each press: "Expressed 70 ml". */
const stepperSaid = (label: string, value: string, unit?: string) => `${label} ${value}${unit ? ` ${unit}` : ''}`;

/**
 * What a stepper's minus and plus say. Best is what one tap does, given by the form: "10 ml less, left", "One hour more".
 * Without it the button leads with what it changes, so it never reads as a direction ("Less left").
 */
export type StepNames = {
  /** What one tap on minus does, such as "10 ml less". */
  less?: string;
  /** What one tap on plus does, such as "10 ml more". */
  more?: string;
};
const stepNames = (label: string, { less, more }: StepNames) => ({ less: less ?? `${label}, less`, more: more ?? `${label}, more` });

/**
 * One large number with minus and plus at each end of a track. `label` names what it sets, in a few words ("Days between
 * waterings"); `less` and `more` say what one tap on each button does, and each press announces the new figure. A held button goes on
 * stepping. On a sheet with an area, the track takes the area's wash.
 */
export function Stepper({ label, value, unit, onMinus, onPlus, ...names }: { label: string; value: string; unit?: string; onMinus: () => void; onPlus: () => void } & StepNames) {
  const { radius } = useTheme();
  const color = useColors();
  const look = useOptionalArea(useContext(SheetArea));
  const said = stepperSaid(label, value, unit);
  const stepped = useSayChange(said);
  return (
    // A track with a round button at each end, so the figure between them reads as the thing being changed.
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: space.sm, backgroundColor: look ? look.wash : color.fill, borderRadius: radius.pill }}>
      <StepperEnd icon="minus" onPress={() => { stepped(); onMinus(); }} label={stepNames(label, names).less} />
      {/* The unit has its own spacing: the figure's tight tracking would run its small letters together. */}
      <Text variant="number" accessibilityLabel={said}>{value}{unit ? <Text variant="secondary" tone="muted" style={{ letterSpacing: 0 }}> {unit}</Text> : null}</Text>
      <StepperEnd icon="plus" onPress={() => { stepped(); onPlus(); }} label={stepNames(label, names).more} />
    </View>
  );
}

/** How often a stepper's button steps again while it is held. */
const HELD_STEP_MS = 150;

/** The presses of a stepper's button: a tap is one step, and a held button goes on stepping until it is let go. `onPressOut` is what else letting go does. */
function useHeldSteps(step: () => void, onPressOut: () => void) {
  const latest = useRef(step);
  useEffect(() => { latest.current = step; });
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const stop = () => clearInterval(timer.current);
  useEffect(() => stop, []);
  return {
    onPress: step,
    onLongPress: () => {
      step();
      timer.current = setInterval(() => latest.current(), HELD_STEP_MS);
    },
    onPressOut: () => { stop(); onPressOut(); },
  };
}

/** The round button at each end of a `Stepper`. */
function StepperEnd({ icon, onPress, label }: { icon: 'minus' | 'plus'; onPress: () => void; label: string }) {
  const { radius } = useTheme();
  const color = useColors();
  const raised = useRaised();
  const { style: pressed, ...press } = usePress({ fade: 'medium' });
  const steps = useHeldSteps(onPress, press.onPressOut);
  return (
    <AnimatedPressable {...press} {...steps} accessibilityRole="button" accessibilityLabel={label}
      style={[{ width: 56, height: 56, borderRadius: radius.pill, backgroundColor: raised, alignItems: 'center', justifyContent: 'center' }, pressed]}>
      <Icon name={icon} size={22} tint={color.ink} />
    </AnimatedPressable>
  );
}

/** A step button with its amount is at least this wide, so a pair ("1m" and "5m") is two pills of one size whatever their figures; two still fit 158 points. */
const STEP_PILL_W = 64;

/**
 * A 44pt minus or plus button with a 48pt tap area. It draws the phone's own symbol, never a typed "−". With no figure beside
 * it to say what it changes, give `amount` ("1m"), drawn after the sign.
 */
export function StepButton({ icon, onPress, label, amount, repeats }: {
  icon: 'minus' | 'plus'; onPress: () => void; label: string; amount?: string;
  /** Goes on stepping while it is held. Leave it out where each step is saved at once. */
  repeats?: boolean;
}) {
  const { radius } = useTheme();
  const color = useColors();
  const { style: pressed, ...press } = usePress({ fade: 'medium' });
  const steps = useHeldSteps(onPress, press.onPressOut);
  return (
    <AnimatedPressable {...press} {...(repeats ? steps : { onPress })} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}
      style={[{ minWidth: amount ? STEP_PILL_W : 44, minHeight: 44, borderRadius: radius.pill, backgroundColor: color.fill, flexDirection: 'row', gap: space.xxs,
        paddingHorizontal: amount ? space.md : 0, alignItems: 'center', justifyContent: 'center' }, pressed]}>
      <Icon name={icon} size={amount ? 14 : 20} tint={color.ink} />
      {amount ? <Text variant="section" style={{ fontVariant: ['tabular-nums'] }}>{amount}</Text> : null}
    </AnimatedPressable>
  );
}

/** A label with minus and plus beside its value, on one row. For several small numbers in one form. Each press announces the new figure, and a held button goes on stepping. */
export function StepperRow({ label, value, unit, onMinus, onPlus, ...names }: { label: string; value: string; unit?: string; onMinus: () => void; onPlus: () => void } & StepNames) {
  const { radius } = useTheme();
  const color = useColors();
  const said = stepperSaid(label, value, unit);
  const stepped = useSayChange(said);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touch + 12, paddingHorizontal: space.lg, paddingVertical: space.sm, backgroundColor: color.surface, borderRadius: radius.md }}>
      <Text tone="muted" style={{ flex: 1 }}>{label}</Text>
      <StepButton icon="minus" repeats onPress={() => { stepped(); onMinus(); }} label={stepNames(label, names).less} />
      <Text variant="bodyStrong" align="center" style={{ minWidth: 72, fontVariant: ['tabular-nums'] }} accessibilityLabel={said}>
        {value}{unit ? <Text variant="secondary" tone="muted"> {unit}</Text> : null}
      </Text>
      <StepButton icon="plus" repeats onPress={() => { stepped(); onPlus(); }} label={stepNames(label, names).more} />
    </View>
  );
}

export type FieldKind = 'email' | 'code' | 'invite' | 'name' | 'otherName' | 'password' | 'newPassword' | 'search';
/**
 * iPhone keeps a closed multiline box to use again, and draws a placeholder put into it later only as tall as the last one. After a
 * box with none, the next one's could not be seen, so a box with none is given a blank one.
 */
const BLANK = ' ';

const FIELD_KINDS: Record<FieldKind, Pick<TextInputProps, 'keyboardType' | 'autoCapitalize' | 'autoComplete' | 'textContentType' | 'secureTextEntry' | 'returnKeyType'>> = {
  email: { keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email', textContentType: 'emailAddress' },
  // The phone offers the code from the email or message above the keyboard.
  code: { keyboardType: 'number-pad', autoCapitalize: 'none', autoComplete: 'one-time-code', textContentType: 'oneTimeCode' },
  // A code someone shared to join them, typed in capitals and never filled in from elsewhere.
  invite: { keyboardType: 'default', autoCapitalize: 'characters', autoComplete: 'off', textContentType: 'none' },
  name: { keyboardType: 'default', autoCapitalize: 'words', autoComplete: 'given-name', textContentType: 'givenName' },
  // Someone else's name, such as a child's: never filled in from the phone's owner, whose name it is not, and never autocorrected.
  otherName: { keyboardType: 'default', autoCapitalize: 'words', autoComplete: 'off', textContentType: 'none' },
  password: { autoCapitalize: 'none', autoComplete: 'current-password', textContentType: 'password', secureTextEntry: true },
  newPassword: { autoCapitalize: 'none', autoComplete: 'new-password', textContentType: 'newPassword', secureTextEntry: true },
  search: { autoCapitalize: 'none', autoComplete: 'off', textContentType: 'none', returnKeyType: 'search' },
};

/** A typed field that another can hand the keyboard to: make one with `useFieldRef`, give it to the field as `ref` and to the one before it as `next`. */
export type FieldHandle = { focus: () => void };
export const useFieldRef = () => useRef<FieldHandle>(null);

/**
 * The bar with Done that sits above an iPhone keyboard. React Native also leaves an empty view of the bar's size where it is
 * written, at the top left of its parent, and from the second field a person opens that view takes every tap meant for what is
 * under it. The box around it has no size and clips, so nothing on the page can be covered.
 */
function DoneBar({ id }: { id: string }) {
  const color = useColors();
  return (
    <View testID="done-bar-clip" collapsable={false} style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
      <InputAccessoryView nativeID={id}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space.lg, backgroundColor: color.surface, borderTopWidth: 1, borderTopColor: color.line }}>
          <Pressable onPress={() => Keyboard.dismiss()} accessibilityRole="button" accessibilityLabel="Done" hitSlop={8}
            style={({ pressed }) => ({ minHeight: controlSize, justifyContent: 'center', paddingHorizontal: space.sm, opacity: pressed ? pressFade.medium : 1 })}>
            <Text variant="bodyStrong" tone="accent">Done</Text>
          </Pressable>
        </View>
      </InputAccessoryView>
    </View>
  );
}

const FIELD_EDGE = 1;
const FIELD_EDGE_ON = 2;

/**
 * The edge of a typed field: a thin `outline`, and while it has the keyboard a thicker ink one. `inset` is what the thicker edge
 * takes from the padding, so nothing inside moves. The web's own focus outline is left out, because this edge says the same.
 */
function useFieldEdge() {
  const color = useColors();
  const [on, setOn] = useState(false);
  return {
    edge: { borderWidth: on ? FIELD_EDGE_ON : FIELD_EDGE, borderColor: on ? color.ink : color.outline },
    inset: on ? FIELD_EDGE_ON - FIELD_EDGE : 0,
    onFocus: () => setOn(true),
    onBlur: () => setOn(false),
  };
}
/**
 * An ink text cursor. The phone's own is a dark blue that is hard to find on a dark field. An iPhone takes it from `selectionColor`
 * and draws the highlight see-through. Android would paint the highlight solid over the words, so there only the cursor is set.
 */
const inkCursor = (ink: string) => (Platform.OS === 'ios' ? { selectionColor: ink } : { cursorColor: ink, selectionHandleColor: ink });
const noWebOutline = Platform.OS === 'web' ? { outlineStyle: 'none' as never } : null;

/**
 * A typed field, labelled one of two ways. A required field's `title` sits above the box, so it stays when typing starts.
 * An `optional` field shows its title inside the box instead, with no "Optional" tag. `unit` sits inside the box after the
 * value ("kg"). A field never shows an example value, which would read as a real one. Every field is named aloud: by `label`
 * when its unit needs words ("Weight in kilograms"), otherwise by its title and unit.
 *
 * The keyboard's return key says what it does: "go" with `onSubmit`, "next" with `next`, otherwise "done", which closes the
 * keyboard. An iPhone number pad has no return key, so it gets a bar above it with the same word. A multiline field keeps
 * return for a new line and gets a Done bar on iPhone instead.
 */
export function TextField({ value, onChange, placeholder, multiline, onBlur, autoCapitalize, maxLength, center, label, keyboardType, title, optional, unit, kind, onSubmit, next, autoFocus, returnKeyType, ref }: {
  value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; onBlur?: () => void;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'; maxLength?: number; center?: boolean; label?: string;
  keyboardType?: 'default' | 'decimal-pad' | 'number-pad' | 'email-address' | 'phone-pad'; title?: string; optional?: boolean; unit?: string;
  /** What the box holds, so the phone offers the right keyboard and can fill it in. */
  kind?: FieldKind; onSubmit?: () => void;
  /** The field the return key moves to, keeping the keyboard open. */
  next?: RefObject<FieldHandle | null>;
  /** Opens the keyboard with the page. Only where typing in this field is the page's one job, never where a tile or chip is the main choice. */
  autoFocus?: boolean;
  /** The word on the keyboard's return key, in place of the one `onSubmit` or `next` would give. */
  returnKeyType?: TextInputProps['returnKeyType'];
  /** The box itself, to move the keyboard to it (`ref.current?.focus()`). */
  ref?: Ref<FieldHandle>;
}) {
  const color = useColors();
  const { fonts, type, radius } = useTheme();
  const fill = kind ? FIELD_KINDS[kind] : null;
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus() }), []);
  const submit = useAfterTyping(onSubmit);
  const doneBar = useId();
  const withDoneBar = multiline && Platform.OS === 'ios';
  const { edge, inset, ...focus } = useFieldEdge();
  const frame = { backgroundColor: color.surface, borderRadius: radius.md, ...edge, paddingHorizontal: space.lg - inset, minHeight: rowHeight };
  const field = (
    <TextInput ref={input} {...inkCursor(color.ink)} value={value} onChangeText={onChange} onFocus={focus.onFocus} onBlur={() => { focus.onBlur(); onBlur?.(); }} placeholder={(optional && title ? title : placeholder) || (withDoneBar ? BLANK : undefined)} placeholderTextColor={color.placeholder}
      multiline={multiline} autoCapitalize={fill?.autoCapitalize ?? autoCapitalize} maxLength={maxLength} keyboardType={fill?.keyboardType ?? keyboardType}
      accessibilityLabel={label ?? (title && unit ? `${title}, ${unit}` : title) ?? placeholder}
      autoComplete={fill?.autoComplete} textContentType={fill?.textContentType} secureTextEntry={fill?.secureTextEntry} autoCorrect={fill ? false : undefined} spellCheck={fill ? false : undefined} autoFocus={autoFocus}
      onSubmitEditing={onSubmit || next ? () => { submit(); next?.current?.focus(); } : undefined}
      returnKeyType={returnKeyType ?? fill?.returnKeyType ?? (multiline ? undefined : onSubmit ? 'go' : next ? 'next' : 'done')} submitBehavior={next && !multiline ? 'submit' : undefined}
      inputAccessoryViewID={withDoneBar ? doneBar : undefined}
      style={[textStyle('body', undefined, fonts, type), { color: color.ink, paddingVertical: space.md - inset, textAlign: center ? 'center' : 'left' }, noWebOutline,
        unit ? { flex: 1, paddingHorizontal: 0 } : frame]} />
  );
  const box = (
    <>
      {unit ? (
        // The whole box opens the keyboard, not only the text inside it. It is a plain view that answers a touch, never a Pressable:
        // Android gives anything pressable a screen-reader stop of its own, named by the text inside it, which here would be just "cm".
        // The unit is hidden from the screen reader too, because the field's own name already says it.
        <View testID="field-box" onStartShouldSetResponder={() => true} onResponderRelease={() => input.current?.focus()}
          style={[frame, { flexDirection: 'row', alignItems: 'center', gap: space.sm }]}>
          {field}
          <Text tone="muted" accessible={false} accessibilityElementsHidden importantForAccessibility="no">{unit}</Text>
        </View>
      ) : field}
      {withDoneBar ? <DoneBar id={doneBar} /> : null}
    </>
  );
  if (!title || optional) return box;
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="secondary" tone="muted">{title}</Text>
      {box}
    </View>
  );
}

/**
 * A `TextField` with no Save button, such as a name on a settings page. What was typed is saved, trimmed, when the cursor leaves the
 * field (the keyboard's Done key or a tap elsewhere) and when the field goes away with the keyboard still open, as it does when the
 * page is left. It is saved as the app is left too, as the phone may close it there. Nothing is saved when the words are the same as last saved. A save that fails (its promise rejects) is forgotten, so
 * the words still in the box are sent again the next time the field is left; saying why it failed is `onSave`'s job.
 * A new `initial`, such as a name saved on another device, fills the box unless something else has been typed in it. So key the
 * field by whose name it is, never by the name: a new key closes the field, which saves a half-typed name.
 */
export function AutoSaveField({ initial, title, kind, required, onSave }: {
  initial: string; title: string; kind?: FieldKind;
  /** An emptied box goes back to the words last saved, and nothing is saved. */
  required?: boolean;
  onSave: (value: string) => unknown;
}) {
  const [value, setValue] = useState(initial);
  const pending = useRef({ value: initial, saved: initial.trim(), required, onSave });
  useEffect(() => {
    pending.current = { ...pending.current, value, required, onSave };
  });
  useEffect(() => {
    const now = pending.current;
    if (now.value.trim() !== now.saved) return;
    now.saved = initial.trim();
    setValue(initial);
  }, [initial]);
  const save = () => {
    const now = pending.current;
    const typed = now.value.trim();
    if (typed === now.saved) return;
    if (now.required && !typed) return setValue(now.saved);
    const before = now.saved;
    now.saved = typed;
    Promise.resolve(now.onSave(typed)).catch(() => { pending.current.saved = before; });
  };
  // Runs once, on the way out, with the latest words held in `pending`.
  useEffect(() => save, []);
  useEffect(() => {
    // An emptied box is left as it is, for whoever is still typing in it.
    const app = AppState.addEventListener('change', (s) => { if (s === 'background' && pending.current.value.trim()) save(); });
    return () => app.remove();
  }, []);
  return <TextField title={title} kind={kind} value={value} onChange={setValue} onBlur={save} />;
}

/**
 * A box that filters a list as you type: a search symbol, the words, and a button that clears them once there are any.
 * `label` says what it searches ("Search plants"); it is the box's pale text and what a screen reader says.
 */
export function SearchField({ value, onChange, label, onSubmit, clearLabel = 'Clear search', autoFocus }: {
  value: string; onChange: (v: string) => void; label: string; onSubmit?: () => void; clearLabel?: string;
  /** Raise the keyboard as the box appears, for a screen whose whole point is to search. */
  autoFocus?: boolean;
}) {
  const color = useColors();
  const { fonts, type, radius } = useTheme();
  const { edge, inset, ...focus } = useFieldEdge();
  const submit = useAfterTyping(onSubmit);
  const CLEAR = 32;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: rowHeight, paddingLeft: space.lg - inset, paddingRight: space.sm - inset,
      backgroundColor: color.surface, borderRadius: radius.pill, ...edge }}>
      <Icon name="search" size={18} />
      <TextInput {...inkCursor(color.ink)} autoFocus={autoFocus} value={value} onChangeText={onChange} placeholder={label} placeholderTextColor={color.placeholder} accessibilityLabel={label} onSubmitEditing={onSubmit && submit} {...focus}
        {...FIELD_KINDS.search} autoCorrect={false} style={[textStyle('body', undefined, fonts, type), { flex: 1, color: color.ink, paddingVertical: space.md - inset, paddingHorizontal: 0 }, noWebOutline]} />
      {value ? (
        <Pressable onPress={() => onChange('')} accessibilityRole="button" accessibilityLabel={clearLabel} hitSlop={(touch - CLEAR) / 2}
          style={({ pressed }) => ({ width: CLEAR, height: CLEAR, borderRadius: radius.pill, backgroundColor: color.fill, alignItems: 'center', justifyContent: 'center', opacity: pressed ? pressFade.medium : 1 })}>
          <Icon name="close" size={14} tint={color.ink} />
        </Pressable>
      ) : <View style={{ width: space.sm }} />}
    </View>
  );
}

const ERROR_ICON = 16;

/**
 * What a form still needs, in a few words ("Enter a name"), shown above its main button after a save was tapped without it.
 * It has an icon, so it never relies on red alone, and a screen reader says it when it appears or changes. It fades in quickly.
 * `keepsRoom` is for a sheet as tall as its content, which stands on its foot: once shown, the message's room stays when it goes, so
 * nothing above it moves under a finger that is still tapping.
 */
export function FormError({ message, keepsRoom }: { message?: string | null; keepsRoom?: boolean }) {
  const color = useColors();
  const { fonts, type } = useTheme();
  // Android speaks it through the live region below. iPhone has no live regions, so there it is announced when it appears or changes.
  useEffect(() => {
    if (message && Platform.OS === 'ios') announce(message);
  }, [message]);
  const [last, setLast] = useState(message);
  if (message && message !== last) setLast(message);
  if (keepsRoom && !message && last) {
    return (
      <View testID="error-room" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ opacity: 0, paddingLeft: ERROR_ICON + space.sm }}>
        <Text variant="secondary">{last}</Text>
      </View>
    );
  }
  return (
    <Reveal open={!!message} accessible accessibilityRole="alert" accessibilityLiveRegion="polite" accessibilityLabel={message ?? undefined} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.sm }}>
      {/* The icon sits level with the first line of the words. */}
      <View style={{ height: textStyle('secondary', undefined, fonts, type).lineHeight, justifyContent: 'center' }}><Icon name="alert" size={ERROR_ICON} tint={color.danger} /></View>
      <Text variant="secondary" tone="danger" style={{ flex: 1 }}>{message}</Text>
    </Reveal>
  );
}

const TRACK_W = 52;
const TRACK_H = 32;
const KNOB = 24;
const EDGE = 1.5;

/**
 * How the switch is drawn, the same on both phones. Off is a pale track with an `outline` edge, 3:1 on a row, and a knob of
 * the same colour at the left; on is a `primary` track with the knob at the right. So on and off differ by fill and by side, and an off switch is
 * never a dot on a track that cannot be seen (Android's own) or grey on grey (the iPhone's).
 */
export const switchLook = (color: Palette, value: boolean) => value
  ? { track: color.primary, edge: color.primary, knob: color.onPrimary, knobEdge: color.onPrimary, side: 'flex-end' as const }
  : { track: color.fill, edge: color.outline, knob: color.outline, knobEdge: color.outline, side: 'flex-start' as const };

/**
 * A setting that is on or off, as one filled row: its name on the left and a switch on the right. A tap anywhere on the row
 * flips it, and a screen reader meets it as one switch with its label and state. `detail` is a grey line under the label.
 */
export function SwitchRow({ label, detail, value, onChange, disabled }: { label: string; detail?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const { radius } = useTheme();
  const color = useColors();
  const look = switchLook(color, value);
  return (
    <Pressable onPress={() => onChange(!value)} disabled={disabled} accessibilityRole="switch" accessibilityLabel={label} accessibilityHint={detail}
      accessibilityState={disabled ? { checked: value, disabled: true } : { checked: value }} {...ariaOnWeb({ checked: value })}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, minHeight: rowHeight,
        paddingHorizontal: space.lg, paddingVertical: space.sm, backgroundColor: color.surface, borderRadius: radius.md, opacity: disabled ? 0.4 : pressed ? pressFade.light : 1 })}>
      {detail ? (
        <View style={{ flexShrink: 1 }}>
          <Text>{label}</Text>
          <Text variant="secondary" tone="muted">{detail}</Text>
        </View>
      ) : <Text style={{ flexShrink: 1 }}>{label}</Text>}
      {/* The row is the one switch a screen reader meets, so the drawing is hidden and takes no touches. It does not slide: the knob is on its new side at once. */}
      <View testID="switch-drawing" pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={{ width: TRACK_W, height: TRACK_H, borderRadius: radius.pill, borderWidth: EDGE, borderColor: look.edge, backgroundColor: look.track,
          paddingHorizontal: (TRACK_H - KNOB) / 2 - EDGE, flexDirection: 'row', alignItems: 'center', justifyContent: look.side }}>
        <View testID="switch-knob" style={{ width: KNOB, height: KNOB, borderRadius: KNOB / 2, borderWidth: EDGE, borderColor: look.knobEdge, backgroundColor: look.knob }} />
      </View>
    </Pressable>
  );
}

/** A small label that marks something, such as "New". Words, never a coloured dot alone. With `area` it takes that area's block. */
export function Tag({ label, area }: { label: string; area?: Area }) {
  const { radius } = useTheme();
  const color = useColors();
  const look = useOptionalArea(area);
  return (
    <View style={{ alignSelf: 'flex-start', paddingHorizontal: space.sm, paddingVertical: space.xxs, borderRadius: radius.pill, backgroundColor: look ? look.block : color.fill }}>
      <Text variant="caption" weight="600">{label}</Text>
    </View>
  );
}

const SPINNER = 20;

/**
 * Shown while something is loading or connecting, with a spoken label. For a page's first load, prefer `Skeleton`.
 * With Reduce Motion on it is three still dots of the same size, so nothing turns and nothing moves when it goes.
 */
export function Spinner({ label = 'Loading', tint }: {
  label?: string;
  /** Its colour, for a spinner on a coloured surface such as a button. Muted without it. */
  tint?: string;
}) {
  const color = useColors();
  const hydrated = useHydrated();
  // Server HTML is drawn with the moving spinner, so the still one waits until React has matched it.
  const still = useStill() && hydrated;
  const shade = tint ?? color.muted;
  if (still) {
    return (
      <View testID="spinner-still" accessible accessibilityRole="progressbar" accessibilityLabel={label}
        style={{ width: SPINNER, height: SPINNER, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {[0, 1, 2].map((i) => <View key={i} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: shade }} />)}
      </View>
    );
  }
  return <ActivityIndicator color={shade} accessibilityLabel={label} />;
}
