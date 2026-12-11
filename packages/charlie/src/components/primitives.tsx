import { SymbolView } from 'expo-symbols';
import { isValidElement, useContext, type ReactNode, type Ref } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, Switch, Text as RNText, TextInput, useWindowDimensions, View, type StyleProp, type TextInputInstance, type TextInputProps, type TextProps, type ViewInstance, type ViewProps, type ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { controlSize, italicStyle, OnBlock, pressFade, rowHeight, SheetArea, space, textStyle, touch, useColors, useOptionalArea, useTheme, type Area, type Palette, type Space, type TextWeight, type Tone, type TypeVariant, type ElevationName } from '../theme';

/**
 * Spread onto a line of text on a card of fixed height: it stays on one line and shrinks to fit, so the card never grows and
 * no word is cut off. Write the line short enough to fit at full size on most phones; the shrinking is for narrow ones.
 */
export const oneLine = { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.7 } as const;

/** The text size, as a multiple of the usual one, from which things that sit side by side stack instead. */
export const STACK_SCALE = 1.6;

/**
 * True once the phone's text size is 1.6 times the usual or larger. A component that puts text side by side, such as a time
 * beside an entry or figures beside a figure, stacks them instead, so nothing is squeezed into a column too narrow to read.
 */
export function useStacked(): boolean {
  return useWindowDimensions().fontScale >= STACK_SCALE;
}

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

/**
 * All text. `weight` makes it bolder or lighter within the variant's own typeface; never set a font weight in a style.
 * Its children may be `RichText` runs, whose italic ones take the italic file for the line's weight.
 */
export function Text({ variant = 'body', tone = 'ink', weight, align, style, children, ...rest }: Omit<TextProps, 'children'> & {
  variant?: TypeVariant; tone?: Tone; weight?: TextWeight; align?: 'left' | 'center' | 'right'; children?: ReactNode | RichText;
}) {
  const color = useColors();
  const { fonts, type } = useTheme();
  const onBlock = useContext(OnBlock);
  // Each run is a span inside the one line, so it wraps, counts toward numberOfLines and is read aloud as one piece of text.
  const content = isRuns(children)
    ? children.map((run, i) => run.italic ? <RNText key={i} style={italicStyle(variant, weight, fonts, type)}>{run.text}</RNText> : run.text)
    : children as ReactNode;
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
  const body = [
    { backgroundColor: color[tone], borderRadius: radius.lg }, padded && { padding: space.lg }, outlined && { borderWidth: 1, borderColor: color.line },
    elevation[step], fill && { flex: 1 }, center && { alignItems: 'center' as const, gap: space.xs }, style,
  ];
  if (!onPress) return <View {...rest} ref={ref} style={body}>{children}</View>;
  return (
    <Pressable {...rest} ref={ref} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} style={({ pressed }) => [body, pressed && { opacity: pressFade.light }]}>
      {children}
    </Pressable>
  );
}

/**
 * `primary` is the one main action on a screen; `secondary` sits beside it; `quiet` is a text button in the accent colour.
 * `danger` is a quiet red button at the foot of a form; `destructive` is the filled red answer to a question such as "Delete?".
 */
export type ButtonKind = 'primary' | 'secondary' | 'quiet' | 'danger' | 'destructive' | 'ok' | 'warn';
const buttonColors = (color: Palette): Record<ButtonKind, { bg: string; fg: string }> => ({
  primary: { bg: color.primary, fg: color.onPrimary },
  secondary: { bg: color.fill, fg: color.ink },
  quiet: { bg: 'transparent', fg: color.accent },
  danger: { bg: 'transparent', fg: color.danger },
  destructive: { bg: color.danger, fg: color.onPrimary },
  ok: { bg: color.okButton, fg: color.onOkButton },
  warn: { bg: color.warn, fg: color.onPrimary },
});

/**
 * A pill button. Name it for what it does, in two or three words: "Save entry", "Delete entry". While `loading` it shows a
 * spinner where its words were, keeps its size, takes no taps and is announced as busy.
 */
export function Button({ label, onPress, onLongPress, kind = 'primary', size = 'md', disabled, loading, accessibilityLabel }: {
  label: string; onPress: () => void; onLongPress?: () => void; kind?: ButtonKind; size?: 'md' | 'sm'; disabled?: boolean; accessibilityLabel?: string;
  /** The button's action is under way, such as a save that has been sent. */
  loading?: boolean;
}) {
  const { radius } = useTheme();
  const color = useColors();
  const { bg, fg } = buttonColors(color)[kind];
  const small = size === 'sm';
  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} disabled={disabled || loading} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={loading ? { disabled: true, busy: true } : disabled ? { disabled: true } : undefined} hitSlop={small ? 6 : 0}
      style={({ pressed }) => ({
        backgroundColor: bg, borderRadius: radius.pill, minHeight: small ? 40 : 54, minWidth: small ? 72 : undefined,
        paddingHorizontal: small ? space.lg : space.xl, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : pressed ? pressFade.light : 1,
      })}>
      {/* The words stay in place, unseen, so the button keeps its width while the spinner stands in for them. */}
      <Text variant={small ? 'secondary' : 'bodyStrong'} weight="700" style={{ color: fg, opacity: loading ? 0 : 1 }}>{label}</Text>
      {loading ? (
        <View testID="button-spinner" pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' }}>
          <Spinner tint={fg} />
        </View>
      ) : null}
    </Pressable>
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
export function Chevron({ direction = 'right', size = 18, tint }: { direction?: 'left' | 'right' | 'down' | 'up'; size?: number; tint?: string }) {
  const color = useColors();
  const material = { left: 'chevron_left', right: 'chevron_right', down: 'expand_more', up: 'expand_less' }[direction];
  return (
    <SymbolView testID={`chevron-${direction}`} name={{ ios: `chevron.${direction}`, android: material, web: material } as never}
      // Material's chevron sits small inside its box, so Android and web draw it a little larger to match the iPhone one.
      size={Platform.OS === 'ios' ? size : Math.round(size * 1.35)} tintColor={tint ?? color.subtle} weight={Platform.OS === 'ios' ? 'semibold' : undefined} />
  );
}

/**
 * One symbol per idea, chosen to look alike on both phones: SF Symbols on iPhone, Material Symbols on Android and the web.
 * Outlined on both, because Android's Material Symbols font has no filled glyphs.
 */
export const ICONS = {
  plus: { ios: 'plus', android: 'add' },
  close: { ios: 'xmark', android: 'close' },
  check: { ios: 'checkmark.circle', android: 'check_circle' },
  tick: { ios: 'checkmark', android: 'check' },
  minus: { ios: 'minus', android: 'remove' },
  trash: { ios: 'trash', android: 'delete' },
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
  note: { ios: 'note.text', android: 'description' },
  up: { ios: 'arrow.up', android: 'arrow_upward' },
  down: { ios: 'arrow.down', android: 'arrow_downward' },
  same: { ios: 'equal', android: 'equal' },
  play: { ios: 'play.fill', android: 'play_arrow' },
  pause: { ios: 'pause.fill', android: 'pause' },
  stop: { ios: 'stop.fill', android: 'stop' },
  sun: { ios: 'sun.max', android: 'sunny' },
  undo: { ios: 'arrow.uturn.backward', android: 'undo' },
  offline: { ios: 'wifi.slash', android: 'wifi_off' },
  cloudOff: { ios: 'icloud.slash', android: 'cloud_off' },
  warning: { ios: 'exclamationmark.triangle', android: 'warning' },
} as const;
export type IconName = keyof typeof ICONS;

/** A small picture for an action or a direction. It is decorative: put the meaning in words or a label beside it. */
export function Icon({ name, size = 18, tint }: { name: IconName; size?: number; tint?: string }) {
  const color = useColors();
  const symbol = ICONS[name];
  // A name from an older version or a typo draws nothing rather than taking the whole screen down.
  if (!symbol) {
    if (typeof __DEV__ !== 'undefined' && __DEV__) console.warn(`charlie: there is no icon "${String(name)}". See the Icon names in docs/components/buttons.md.`);
    return null;
  }
  return <SymbolView testID={`icon-${name}`} name={{ ios: symbol.ios, android: symbol.android, web: symbol.android } as never} size={size} tintColor={tint ?? color.muted} />;
}

/** A round button that shows only a picture, so its `label` is what a screen reader says: "Close", never "X". */
export function IconButton({ icon, onPress, label }: { icon: IconName | Exclude<ReactNode, string>; onPress: () => void; label: string }) {
  const { radius } = useTheme();
  const color = useColors();
  const onBlock = useContext(OnBlock);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={8}
      style={({ pressed }) => ({ width: controlSize, height: controlSize, borderRadius: radius.pill, backgroundColor: onBlock ? color.surface : color.fill, alignItems: 'center', justifyContent: 'center', opacity: pressed ? pressFade.medium : 1 })}>
      {typeof icon === 'string' ? <Icon name={icon as IconName} size={16} tint={color.ink} /> : icon}
    </Pressable>
  );
}

// The web reads `selected` on a button as nothing; `aria-pressed` is how a browser says a toggle button is on.
const pressedOnWeb = (on: boolean) => (Platform.OS === 'web' ? { 'aria-pressed': on } : {});

/**
 * One choice among a few. A chosen chip is filled: in ink on a page, and on a sheet with an area in that area's colour,
 * outlined in ink and set bolder, so the choice is never shown by colour alone.
 */
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const { radius } = useTheme();
  const color = useColors();
  const look = useOptionalArea(useContext(SheetArea));
  const chosen = look ? { fill: look.block, line: color.ink, text: color.ink } : { fill: color.primary, line: color.primary, text: color.onPrimary };
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!selected }} {...pressedOnWeb(!!selected)} hitSlop={(touch - controlSize) / 2}
      style={{ minHeight: controlSize, paddingHorizontal: space.lg, borderRadius: radius.pill, justifyContent: 'center',
        borderWidth: 1.5, borderColor: selected ? chosen.line : color.line, backgroundColor: selected ? chosen.fill : color.surface }}>
      {/* One line: Android measured the chip for one line and then wrapped its last word out of sight ("This" for "This year"). */}
      <Text variant="section" numberOfLines={1} weight={selected && look ? '700' : undefined} style={{ color: selected ? chosen.text : color.ink }}>{label}</Text>
    </Pressable>
  );
}

/**
 * Chips that wrap onto more rows, or with `scroll`, stay on one row that scrolls sideways. The scrolling row runs to the
 * screen's edges, so a chip cut off at the edge shows there are more.
 */
export function ChipGroup({ children, scroll }: { children: ReactNode; scroll?: boolean }) {
  if (!scroll) return <Row gap="sm" wrap>{children}</Row>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} testID="chip-scroll" style={{ marginHorizontal: -space.lg, flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.sm, alignItems: 'center' }}>
      {children}
    </ScrollView>
  );
}

/** Two to four views of one thing, side by side. The chosen one is filled and bolder, well past 3:1 against the track. */
export function Segmented<T extends string>({ options, value, onChange }: { options: [T, string][]; value: T; onChange: (v: T) => void }) {
  const { radius } = useTheme();
  const color = useColors();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: color.fill, borderRadius: radius.pill, padding: 4 }}>
      {options.map(([v, label]) => (
        <Pressable key={v} onPress={() => onChange(v)} accessibilityRole="tab" accessibilityState={{ selected: v === value }}
          style={{ flex: 1, minHeight: controlSize, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: v === value ? color.primary : 'transparent' }}>
          <Text variant="secondary" weight={v === value ? '700' : '500'} style={{ color: v === value ? color.onPrimary : color.muted }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** One large number with minus and plus at each end of a track. On a sheet with an area, the track takes the area's wash. */
export function Stepper({ value, unit, label, onMinus, onPlus }: { value: string; unit?: string; label?: string; onMinus: () => void; onPlus: () => void }) {
  const { radius } = useTheme();
  const color = useColors();
  const look = useOptionalArea(useContext(SheetArea));
  const btn = (icon: 'minus' | 'plus', onPress: () => void, a11y: string) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y}
      style={({ pressed }) => ({ width: 56, height: 56, borderRadius: radius.pill, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', opacity: pressed ? pressFade.medium : 1 })}>
      <Icon name={icon} size={22} tint={color.ink} />
    </Pressable>
  );
  return (
    // A track with a round button at each end, so the figure between them reads as the thing being changed.
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: space.sm, backgroundColor: look ? look.wash : color.fill, borderRadius: radius.pill }}>
      {btn('minus', onMinus, label ? `Less ${label}` : 'Less')}
      <Text variant="number">{value}{unit ? <Text variant="secondary" tone="muted"> {unit}</Text> : null}</Text>
      {btn('plus', onPlus, label ? `More ${label}` : 'More')}
    </View>
  );
}

/** A 44pt minus or plus button with a 48pt tap area. It draws the phone's own symbol, never a typed "−". */
export function StepButton({ icon, onPress, label }: { icon: 'minus' | 'plus'; onPress: () => void; label: string }) {
  const { radius } = useTheme();
  const color = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}
      style={({ pressed }) => ({ width: 44, height: 44, borderRadius: radius.pill, backgroundColor: color.fill, alignItems: 'center', justifyContent: 'center', opacity: pressed ? pressFade.medium : 1 })}>
      <Icon name={icon} size={20} tint={color.ink} />
    </Pressable>
  );
}

/** A label with minus and plus beside its value, on one row. For several small numbers in one form. */
export function StepperRow({ label, value, unit, onMinus, onPlus }: { label: string; value: string; unit?: string; onMinus: () => void; onPlus: () => void }) {
  const { radius } = useTheme();
  const color = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touch + 12, paddingHorizontal: space.lg, paddingVertical: space.sm, backgroundColor: color.surface, borderRadius: radius.md }}>
      <Text tone="muted" style={{ flex: 1 }}>{label}</Text>
      <StepButton icon="minus" onPress={onMinus} label={`Less ${label.toLowerCase()}`} />
      <Text variant="bodyStrong" align="center" style={{ minWidth: 72, fontVariant: ['tabular-nums'] }} accessibilityLabel={`${label} ${value}${unit ? ` ${unit}` : ''}`}>
        {value}{unit ? <Text variant="secondary" tone="muted"> {unit}</Text> : null}
      </Text>
      <StepButton icon="plus" onPress={onPlus} label={`More ${label.toLowerCase()}`} />
    </View>
  );
}

export type FieldKind = 'email' | 'code' | 'invite' | 'name' | 'password' | 'newPassword' | 'search';
const FIELD_KINDS: Record<FieldKind, Pick<TextInputProps, 'keyboardType' | 'autoCapitalize' | 'autoComplete' | 'textContentType' | 'secureTextEntry' | 'returnKeyType'>> = {
  email: { keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email', textContentType: 'emailAddress' },
  // The phone offers the code from the email or message above the keyboard.
  code: { keyboardType: 'number-pad', autoCapitalize: 'none', autoComplete: 'one-time-code', textContentType: 'oneTimeCode' },
  // A code someone shared to join them, typed in capitals and never filled in from elsewhere.
  invite: { keyboardType: 'default', autoCapitalize: 'characters', autoComplete: 'off', textContentType: 'none' },
  name: { keyboardType: 'default', autoCapitalize: 'words', autoComplete: 'given-name', textContentType: 'givenName' },
  password: { autoCapitalize: 'none', autoComplete: 'current-password', textContentType: 'password', secureTextEntry: true },
  newPassword: { autoCapitalize: 'none', autoComplete: 'new-password', textContentType: 'newPassword', secureTextEntry: true },
  search: { autoCapitalize: 'none', autoComplete: 'off', textContentType: 'none', returnKeyType: 'search' },
};

/**
 * A typed field, labelled one of two ways. A required field's `title` sits above the box, so it stays when typing starts.
 * An `optional` field shows its title inside the box instead, with no "Optional" tag. `unit` sits inside the box after the
 * value ("kg"). A field never shows an example value, which would read as a real one.
 */
export function TextField({ value, onChange, placeholder, multiline, onBlur, autoCapitalize, maxLength, center, label, keyboardType, title, optional, unit, kind, onSubmit, autoFocus, returnKeyType, ref }: {
  value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; onBlur?: () => void;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'; maxLength?: number; center?: boolean; label?: string;
  keyboardType?: 'default' | 'decimal-pad' | 'number-pad' | 'email-address' | 'phone-pad'; title?: string; optional?: boolean; unit?: string;
  /** What the box holds, so the phone offers the right keyboard and can fill it in. */
  kind?: FieldKind; onSubmit?: () => void;
  /** Opens the keyboard in this field as soon as it appears: for the one field of a sheet opened to type in. */
  autoFocus?: boolean;
  /** The word on the keyboard's return key, such as `next` in a form of several fields. */
  returnKeyType?: TextInputProps['returnKeyType'];
  /** The box itself, to move the keyboard to it (`ref.current?.focus()`). */
  ref?: Ref<TextInputInstance>;
}) {
  const color = useColors();
  const { fonts, type, radius } = useTheme();
  const fill = kind ? FIELD_KINDS[kind] : null;
  const frame = { backgroundColor: color.surface, borderRadius: radius.md, borderWidth: 1, borderColor: color.line, paddingHorizontal: space.lg, minHeight: rowHeight };
  const input = (
    <TextInput ref={ref} autoFocus={autoFocus} value={value} onChangeText={onChange} onBlur={onBlur} placeholder={optional && title ? title : placeholder} placeholderTextColor={color.subtle}
      multiline={multiline} autoCapitalize={fill?.autoCapitalize ?? autoCapitalize} maxLength={maxLength} keyboardType={fill?.keyboardType ?? keyboardType} accessibilityLabel={label ?? title ?? placeholder}
      autoComplete={fill?.autoComplete} textContentType={fill?.textContentType} secureTextEntry={fill?.secureTextEntry} autoCorrect={fill ? false : undefined} onSubmitEditing={onSubmit}
      returnKeyType={returnKeyType ?? fill?.returnKeyType ?? (onSubmit ? 'go' : undefined)}
      style={[textStyle('body', undefined, fonts, type), { color: color.ink, paddingVertical: space.md, textAlign: center ? 'center' : 'left' },
        unit ? { flex: 1, paddingHorizontal: 0 } : frame]} />
  );
  const box = unit ? (
    <View style={[frame, { flexDirection: 'row', alignItems: 'center', gap: space.sm }]}>
      {input}
      <Text tone="muted">{unit}</Text>
    </View>
  ) : input;
  if (!title || optional) return box;
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="secondary" tone="muted">{title}</Text>
      {box}
    </View>
  );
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
  const CLEAR = 32;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: rowHeight, paddingLeft: space.lg, paddingRight: space.sm,
      backgroundColor: color.surface, borderRadius: radius.pill, borderWidth: 1, borderColor: color.line }}>
      <Icon name="search" size={18} />
      <TextInput autoFocus={autoFocus} value={value} onChangeText={onChange} placeholder={label} placeholderTextColor={color.subtle} accessibilityLabel={label} onSubmitEditing={onSubmit}
        {...FIELD_KINDS.search} autoCorrect={false} style={[textStyle('body', undefined, fonts, type), { flex: 1, color: color.ink, paddingVertical: space.md, paddingHorizontal: 0 }]} />
      {value ? (
        <Pressable onPress={() => onChange('')} accessibilityRole="button" accessibilityLabel={clearLabel} hitSlop={(touch - CLEAR) / 2}
          style={({ pressed }) => ({ width: CLEAR, height: CLEAR, borderRadius: radius.pill, backgroundColor: color.fill, alignItems: 'center', justifyContent: 'center', opacity: pressed ? pressFade.medium : 1 })}>
          <Icon name="close" size={14} tint={color.ink} />
        </Pressable>
      ) : <View style={{ width: space.sm }} />}
    </View>
  );
}

/** What a form still needs, in a few words ("Enter a name"), shown above its main button after a save was tapped without it. */
export function FormError({ message }: { message?: string | null }) {
  if (!message) return null;
  return <Text variant="secondary" tone="danger" accessibilityRole="alert" accessibilityLiveRegion="polite">{message}</Text>;
}

// The web switch ignores thumbColor while it is on and paints its own teal thumb unless given activeThumbColor.
const thumbOnWeb = (thumb: string) => (Platform.OS === 'web' ? { activeThumbColor: thumb } : {});

/** A setting that is on or off. The whole row toggles it, and a screen reader hears its label and its state. */
export function SwitchRow({ label, detail, value, onChange, disabled }: { label: string; detail?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const color = useColors();
  return (
    <Pressable onPress={() => onChange(!value)} disabled={disabled} accessibilityRole="switch" accessibilityLabel={label} accessibilityHint={detail}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: space.sm,
        backgroundColor: pressed ? color.fill : 'transparent', opacity: disabled ? 0.4 : 1 })}>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{label}</Text>
        {detail ? <Text variant="secondary" tone="muted">{detail}</Text> : null}
      </View>
      {/* Hidden from the screen reader: the row already says what it is and whether it is on. */}
      <Switch value={value} onValueChange={onChange} disabled={disabled} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden
        trackColor={{ false: color.subtle, true: color.primary }} thumbColor={color.surface} ios_backgroundColor={color.subtle}
        {...thumbOnWeb(color.surface)} />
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
  const still = useReducedMotion();
  const shade = tint ?? color.muted;
  if (still) {
    return (
      <View testID="spinner-still" accessible accessibilityRole="progressbar" accessibilityLabel={label}
        style={{ width: SPINNER, height: SPINNER, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {[0, 1, 2].map((i) => <View key={i} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: shade }} />)}
      </View>
    );
  }
  return <ActivityIndicator size="small" color={shade} accessibilityLabel={label} />;
}
