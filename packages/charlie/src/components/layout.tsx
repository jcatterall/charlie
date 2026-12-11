import { createContext, useContext, useState, type ReactNode } from 'react';
import { Platform, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedRef, type AnimatedRef } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { controlSize, pressFade, SheetArea, space, useColors, type Area, type Shape, useTheme } from '../theme';
import { Block } from './Block';
import { Button, Chevron, Icon, IconButton, Row, Text, type IconName, type RichText } from './primitives';

/** The height of the iPhone's floating tab bar. Android's tab bar is not drawn over the page, so a docked bar there needs no offset. */
const TAB_BAR = 64;
/** A docked bar's height with one row, used until it has been measured. */
const DOCK_HEIGHT = 72;
/** The tallest bottom inset that is only the home indicator's. */
const HOME_INDICATOR = 40;

/**
 * How far above the bottom of an iPhone's screen a docked bar sits so it rests just above the tab bar. Inside a tab the bottom
 * inset already reaches the top of the tab bar; if the inset is only the home indicator's, the tab bar's height is added.
 */
export function aboveTabBar(bottomInset: number): number {
  return bottomInset > HOME_INDICATOR ? bottomInset : bottomInset + TAB_BAR;
}

/**
 * The height of whatever the app floats over the bottom of every page, such as a bar for something running, so a page scrolls
 * its last card clear of it and a docked bar sits above it. Set it once around all pages.
 */
export const BottomOverlay = createContext(0);

/** The page's scroll view, for a child that needs to scroll it, such as a card dragged near the edge. */
export const ScrollRefContext = createContext<AnimatedRef<Animated.ScrollView> | null>(null);

type PageProps = {
  children: ReactNode;
  scroll?: boolean;
  /** A page inside a tab bar: extra room at the bottom so the last item clears the bar. */
  tabs?: boolean;
  /** A full-screen form, with `header` pinned at the top and `footer` (the main button) pinned at the bottom. */
  modal?: boolean;
  /** A bottom sheet that fits its content. */
  sheet?: boolean;
  /** Adds pull to refresh. */
  onRefresh?: () => Promise<unknown>;
  /** Stays fixed above the content, such as a `WarningBanner`. */
  banner?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  /** Floats over the bottom of the page, above the tab bar and within reach of a thumb. */
  dock?: ReactNode;
};

/**
 * Every page, sheet and form. It sets the page colour, the safe areas, scrolling and the keyboard behaviour, which differ between
 * iPhone and Android, so a screen never works around them itself. `area` makes it a form for that area: its `SheetHeader` becomes
 * a block of that colour, and its chosen chips and steppers take the colour too.
 */
export function Screen({ area, shape, ...props }: PageProps & {
  area?: Area;
  /** A picture for the header's corner in place of the area's shape. */
  shape?: Shape;
}) {
  return (
    <SheetArea.Provider value={area ?? null}>
      <SheetShape.Provider value={shape}><Page {...props} /></SheetShape.Provider>
    </SheetArea.Provider>
  );
}

const SheetShape = createContext<Shape | undefined>(undefined);

function Page({ children, scroll = true, tabs, modal, sheet, onRefresh, banner, header, footer, dock }: PageProps) {
  const color = useColors();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  // The docked bar's own height, so the page can always scroll its last item clear of it, however many rows the bar has.
  const [dockHeight, setDockHeight] = useState(DOCK_HEIGHT);
  const overlay = useContext(BottomOverlay);
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const refresh = () => {
    setRefreshing(true);
    onRefresh?.().finally(() => setRefreshing(false));
  };
  const content = { flexGrow: 1, paddingHorizontal: space.lg, paddingTop: (modal || sheet) && !header ? space.lg : 0, paddingBottom: (tabs ? 120 : space.xxl) + (dock ? dockHeight : 0) + overlay, gap: space.lg };
  if (sheet) {
    // No flex: 1 here, so a fit-to-contents sheet can measure its content. iOS adds the bottom inset to the sheet itself.
    const bottom = Platform.OS === 'android' ? insets.bottom + space.lg : space.lg;
    return (
      <ScrollView style={{ flexGrow: 0, backgroundColor: color.bg }} contentContainerStyle={{ ...content, flexGrow: 0, paddingBottom: bottom }}
        keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false}>{children}</ScrollView>
    );
  }
  // The top edge counts for a modal too: one the phone shows full height (as when it opens first, from a link) would otherwise
  // put its title under the clock.
  const edges = modal ? (['top', 'bottom'] as const) : (['top'] as const);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={edges}>
      {banner}
      {header ? <View style={{ paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.md }}>{header}</View> : null}
      {scroll ? (
        <ScrollRefContext.Provider value={scrollRef}>
          <Animated.ScrollView ref={scrollRef} contentContainerStyle={content} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
            refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={color.muted} colors={[color.ink]} /> : undefined}>{children}</Animated.ScrollView>
        </ScrollRefContext.Provider>
      ) : (
        <View style={content}>{children}</View>
      )}
      {footer ? <View style={{ paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.sm, borderTopWidth: 1, borderTopColor: color.line }}>{footer}</View> : null}
      {dock ? <View testID="dock" onLayout={(e) => setDockHeight(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, bottom: (tabs ? (Platform.OS === 'android' ? 0 : aboveTabBar(insets.bottom)) : insets.bottom) + overlay }}>{dock}</View> : null}
    </SafeAreaView>
  );
}

/**
 * A small, calm pill under the status bar for a state that affects the whole app, such as being offline. Keep it to a few
 * words so it fits on one line. `onPress` makes it a button that leads to where the state can be dealt with.
 */
export function WarningBanner({ message, icon = 'offline', onPress, hint }: { message: string; icon?: IconName; onPress?: () => void; hint?: string }) {
  const { radius } = useTheme();
  const color = useColors();
  return (
    // A solid strip with a hairline under it, so scrolled content passes under the pill rather than meeting it at its edge.
    <View testID="banner-strip" style={{ alignItems: 'center', paddingTop: space.xs, paddingBottom: space.sm, backgroundColor: color.bg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line }}>
      <Pressable accessible accessibilityRole={onPress ? 'button' : 'alert'} accessibilityLabel={message} accessibilityHint={hint} onPress={onPress} disabled={!onPress} hitSlop={8}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: color.fill, borderRadius: radius.pill,
          paddingHorizontal: space.md, paddingVertical: space.xs, opacity: pressed ? pressFade.medium : 1 })}>
        <Icon name={icon} size={14} />
        <Text variant="caption" tone="muted">{message}</Text>
      </Pressable>
    </View>
  );
}

export type NoticeTone = 'info' | 'ok' | 'warn' | 'danger';
const NOTICE: Record<NoticeTone, { icon: IconName; word: string }> = {
  info: { icon: 'info', word: 'Note' },
  ok: { icon: 'check', word: 'Done' },
  warn: { icon: 'warning', word: 'Warning' },
  danger: { icon: 'warning', word: 'Problem' },
};

/**
 * A message that stays in the page until it is dealt with, about the content beside it: something that could not load, a
 * limit that has been reached, a setting worth knowing about. It is a quiet outlined panel with a symbol and plain words;
 * the tone changes the symbol and its colour, never the words' colour, so it reads the same without colour. One `action`
 * at most, named for what it does. For what just happened use a toast; for a state of the whole app, `WarningBanner`.
 */
export function Notice({ title, message, tone = 'info', action, onDismiss, dismissLabel = 'Dismiss' }: {
  /** A few words in bold. Leave it out when the message is one short sentence. */
  title?: string;
  message: string; tone?: NoticeTone;
  action?: { label: string; onPress: () => void };
  /** Shows a close button. Only for a notice that does not need an answer. */
  onDismiss?: () => void; dismissLabel?: string;
}) {
  const { radius } = useTheme();
  const color = useColors();
  const { icon, word } = NOTICE[tone];
  const urgent = tone === 'warn' || tone === 'danger';
  return (
    <View testID={`notice-${tone}`} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.md, padding: space.lg, borderRadius: radius.md, borderWidth: 1, borderColor: color.line, backgroundColor: color.fill }}>
      <View style={{ paddingTop: space.xxs }}><Icon name={icon} size={20} tint={tone === 'info' ? color.muted : color[tone]} /></View>
      <View style={{ flex: 1, gap: space.xs }}>
        <View accessible accessibilityRole={urgent ? 'alert' : undefined} accessibilityLabel={`${word}: ${title ? `${title}. ` : ''}${message}`} style={{ gap: space.xxs }}>
          {title ? <Text variant="bodyStrong">{title}</Text> : null}
          <Text variant="secondary">{message}</Text>
        </View>
        {action ? <View style={{ alignSelf: 'flex-start' }}><Button label={action.label} kind="secondary" size="sm" onPress={action.onPress} /></View> : null}
      </View>
      {onDismiss ? <IconButton icon="close" label={dismissLabel} onPress={onDismiss} /> : null}
    </View>
  );
}

/** A page's title, an optional line under it (a string, or `RichText` runs with italic), and room on the right for one or two buttons. */
export function Header({ title, subtitle, right }: { title: string; subtitle?: RichText; right?: ReactNode }) {
  return (
    <Row style={{ marginTop: space.sm }}>
      <View style={{ flex: 1 }}>
        <Text variant="title" accessibilityRole="header">{title}</Text>
        {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
      </View>
      {right}
    </Row>
  );
}

/** Every sheet and form's title, with the same round close button on the right. On a `Screen` with an `area` it is a block of that colour. */
export function SheetHeader({ title, subtitle, onClose, closeLabel = 'Close' }: { title: string; subtitle?: string; onClose: () => void; closeLabel?: string }) {
  const area = useContext(SheetArea);
  const shape = useContext(SheetShape);
  const row = (
    <Row>
      <View style={{ flex: 1 }}>
        <Text variant="heading" accessibilityRole="header">{title}</Text>
        {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
      </View>
      <IconButton icon="close" label={closeLabel} onPress={onClose} />
    </Row>
  );
  return area ? <Block area={area} shape={shape}>{row}</Block> : row;
}

/** A titled group of content, with an optional action on the right of the title. */
export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <View style={{ gap: space.sm }}>
      <Row style={{ minHeight: 28 }}>
        <Text variant="section" tone="muted" style={{ flex: 1 }} accessibilityRole="header">{title}</Text>
        {action}
      </Row>
      {children}
    </View>
  );
}

/** A text link back to the previous screen, for pushed screens without a native header. Say where it goes: "Settings". */
export function BackButton({ label, onPress }: { label: string; onPress: () => void }) {
  const color = useColors();
  return (
    <View style={{ alignSelf: 'flex-start', marginTop: space.sm }}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Back to ${label}`} hitSlop={12}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.xxs, minHeight: controlSize, opacity: pressed ? pressFade.strongest : 1 })}>
        <Chevron direction="left" size={20} tint={color.accent} />
        <Text variant="bodyStrong" tone="accent">{label}</Text>
      </Pressable>
    </View>
  );
}

/** Previous and next arrows around a label, such as a day. Leave out a handler to hide that arrow. */
export function Pager({ label, onPrevious, onNext, previousLabel = 'Previous', nextLabel = 'Next' }: {
  label: string; onPrevious?: () => void; onNext?: () => void; previousLabel?: string; nextLabel?: string;
}) {
  const color = useColors();
  const slot = (direction: 'left' | 'right', a11y: string, onPress?: () => void) =>
    onPress ? <IconButton icon={<Chevron direction={direction} tint={color.ink} />} label={a11y} onPress={onPress} /> : <View style={{ width: controlSize }} />;
  return (
    <Row>
      {slot('left', previousLabel, onPrevious)}
      <Text variant="bodyStrong" align="center" style={{ flex: 1 }}>{label}</Text>
      {slot('right', nextLabel, onNext)}
    </Row>
  );
}
