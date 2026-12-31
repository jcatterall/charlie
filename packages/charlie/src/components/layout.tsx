import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { AccessibilityInfo, Keyboard, LayoutAnimation, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text as RNText, useWindowDimensions, View, type KeyboardEvent } from 'react-native';
import Animated, { useAnimatedRef, type AnimatedRef } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { controlSize, OnBlock, pressFade, SheetArea, space, touch, useColors, useStill, type Area, type Shape, useTheme } from '../theme';
import { announce } from './announce';
import { Block } from './Block';
import { ArrowAtEdge } from './edge';
import { showField, showSheetEnd } from './inSight';
import { Button, Chevron, Icon, IconButton, oneLine, Row, Text, useStacked, type IconName, type RichText } from './primitives';
import { SheetFoot, SheetRoom } from './sheetRoom';
import { useOneTap } from './taps';

/** The height of the iPhone's floating tab bar. Android's tab bar is not drawn over the page, so a docked bar there needs no offset. */
const TAB_BAR = 64;
/** A docked bar's height with one row, used until it has been measured. */
const DOCK_HEIGHT = 72;
/** The tallest bottom inset that is only the home indicator's. */
const HOME_INDICATOR = 40;

/** Dragging the page closes the keyboard: with the finger on iPhone, as soon as the drag starts on Android. */
const DRAG_CLOSES_KEYBOARD = Platform.OS === 'ios' ? 'interactive' : 'on-drag';

/** For the empty space of a pinned header or footer, which is outside the scroll view that otherwise closes the keyboard on a tap. */
const closeKeyboard = () => {
  Keyboard.dismiss();
  return false;
};

type Measurable = { measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void };

/** Android can only scroll to what it has already drawn, which is a moment after React has laid it out. */
const DRAWN_MS = 50;

/**
 * How much of `body` the open keyboard covers. `gap` is how far the body's foot is from the foot of the screen, and `room` the most a
 * sheet can be tall. While the keyboard is open the field being typed in is kept in sight: as the page makes room, and whenever
 * `settle` is called because the page changed or another field took the keyboard.
 */
function useKeyboardCover(body: { current: Measurable | null }, scroll: { current: unknown }, sheet: boolean, gap: number, room: number): { cover: number; settle: () => void } {
  const [cover, setCover] = useState(0);
  const opened = useRef<number | null>(null);
  /** How long the page takes to make room, while the keyboard is open. */
  const settles = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const still = useStill();
  const settle = useCallback(() => {
    clearTimeout(timer.current);
    if (settles.current != null) timer.current = setTimeout(() => showField(scroll.current, !still), settles.current);
  }, [scroll, still]);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const move = (e: KeyboardEvent | null, to: number) => {
      if (ios && !still && e?.duration) LayoutAnimation.configureNext({ duration: e.duration, update: { duration: e.duration, type: 'keyboard' } });
      setCover(to);
    };
    const shown = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (e) => {
      const { screenY: top, height: keyboard } = e.endCoordinates;
      const wait = ios ? (e.duration ?? 0) + DRAWN_MS : DRAWN_MS;
      if (sheet && ios) {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => showSheetEnd(scroll.current, !still, keyboard, room), wait);
        return;
      }
      if (sheet) {
        // An Android sheet rises with the keyboard as it opens, but stays put when the keyboard then grows, as it does from a
        // number pad to letters. The sheet is made taller by that growth, which lifts its last field and main button with it.
        opened.current ??= top;
        return move(e, Math.max(0, opened.current - top));
      }
      settles.current = wait;
      body.current?.measureInWindow((_x, y, _w, height) => {
        // Android's measurement is on screen, so it is nothing where the window already shrank. An iPhone card-style modal is
        // measured from its own top, not the screen's, so there the body's known distance from the foot of the screen is used.
        move(e, Math.max(0, ios ? keyboard - gap : y + height - top));
        settle();
      });
    });
    const hidden = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', (e) => {
      opened.current = null;
      settles.current = null;
      clearTimeout(timer.current);
      move(e, 0);
    });
    return () => {
      clearTimeout(timer.current);
      shown.remove();
      hidden.remove();
    };
  }, [body, scroll, still, sheet, gap, room, settle]);
  return { cover, settle };
}

/**
 * How far above the bottom of an iPhone's screen a docked bar sits so it rests just above the tab bar. Inside a tab the bottom
 * inset already reaches the top of the tab bar; if the inset is only the home indicator's, the tab bar's height is added.
 */
export function aboveTabBar(bottomInset: number): number {
  return bottomInset > HOME_INDICATOR ? bottomInset : bottomInset + TAB_BAR;
}

/**
 * The height of whatever the app floats over the bottom of every page, such as a bar for something running, so a page scrolls
 * its last card clear of it, a pinned footer is lifted above it, and a docked bar sits above it. Set it once around all pages.
 */
export const BottomOverlay = createContext(0);

/**
 * Told the height of a page's docked bar while it shows, and 0 when it goes. Set it around all pages so a toast is drawn above
 * the bar: a toast with Undo must not cover the bar's own Done.
 */
export const DockSpace = createContext<(height: number) => void>(() => {});

/** Wraps the buttons in a page's pinned `footer`, so a toast shown on that page rests above them, as it does above a `dock`. */
export function ClearOfToast({ children }: { children: ReactNode }) {
  const report = useContext(DockSpace);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    report(height);
    return () => report(0);
  }, [height, report]);
  return <View testID="clear-of-toast" onLayout={(e) => setHeight(e.nativeEvent.layout.height)} style={{ gap: space.sm }}>{children}</View>;
}

/**
 * True while a bottom sheet is open. A sheet is modal: every `Screen` under it is then hidden from screen readers, so TalkBack
 * and Voice Access cannot reach a card the sheet covers. iPhone does this itself for its own sheets. Set it in the app.
 */
export const UnderSheet = createContext(false);

/** The props that hide what is under an open sheet from a screen reader on both phones. */
const hiddenUnderSheet = (under: boolean) => ({ importantForAccessibility: under ? 'no-hide-descendants' : 'auto', accessibilityElementsHidden: under } as const);

/** Wraps what sits under a sheet without being a `Screen`, such as the tab bar, so an open sheet hides it from screen readers too. */
export function UnderSheetHidden({ children }: { children: ReactNode }) {
  const under = useContext(UnderSheet);
  // Android only: there a sheet is drawn in the same window as the page. iPhone's sheet is modal already, and its tab bar is left as the system lays it out.
  if (Platform.OS !== 'android') return children;
  return <View testID="under-sheet" collapsable={false} style={{ flex: 1 }} {...hiddenUnderSheet(under)}>{children}</View>;
}

/**
 * Moves a screen reader to a sheet's title once it has opened, so the first words heard are what the sheet is. Give the
 * returned ref to the title. `open` is false while a sheet that stays mounted is hidden. `SheetHeader` and `ChoiceSheet` use it.
 */
export function useSpokenTitle(open = true): RefObject<ComponentRef<typeof RNText> | null> {
  const title = useRef<ComponentRef<typeof RNText>>(null);
  useEffect(() => {
    // The web cannot move a screen reader without moving the keyboard's focus and scrolling the page, so it is left alone there.
    if (!open || Platform.OS === 'web') return;
    // After the sheet has slid in: a title still moving is not yet where the focus ring would be drawn.
    const timer = setTimeout(() => { if (title.current) AccessibilityInfo.sendAccessibilityEvent?.(title.current, 'focus'); }, SPOKEN_TITLE_MS);
    return () => clearTimeout(timer);
  }, [open]);
  return title;
}
const SPOKEN_TITLE_MS = 400;

/** The page's scroll view, for a child that needs to scroll it, such as a card dragged near the edge. */
export const ScrollRefContext = createContext<AnimatedRef<Animated.ScrollView> | null>(null);

/** How much of the page's foot is behind what floats over it, such as the tab bar and a `dock`, with a little air. */
export const FootRoom = createContext(0);

/**
 * Takes the page it sits on to its top, with no slide, each time `opened` changes: for a page whose content is swapped for
 * something else from part way down it, which would otherwise be opened part way down too. Draws nothing.
 */
export function PageTop({ opened }: { opened: number | string }) {
  const scroll = useContext(ScrollRefContext);
  const last = useRef(opened);
  useLayoutEffect(() => {
    if (last.current === opened) return;
    last.current = opened;
    scroll?.current?.scrollTo({ y: 0, animated: false });
  }, [opened, scroll]);
  return null;
}

type PageProps = {
  children?: ReactNode;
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
  /** The main button, pinned at the bottom while the page scrolls above it, on a `modal` or a pushed page. */
  footer?: ReactNode;
  /** Floats over the bottom of the page, above the tab bar and within reach of a thumb. */
  dock?: ReactNode;
};

/**
 * Every page, sheet and form. It sets the page colour, the safe areas, scrolling and the keyboard behaviour, which differ between
 * iPhone and Android, so a screen never works around them itself. `area` makes it a form for that area: its `SheetHeader` becomes
 * a block of that colour, and its chosen chips and steppers take the colour too.
 *
 * The keyboard: dragging the page closes it, and so does a tap on the empty part of a pinned header or footer. While it is
 * open, the page is padded by however much of it the keyboard covers, so a pinned footer rides above it. The focused field and its
 * label are kept in view, with room for the button under it where there is any.
 */
export function Screen({ area, shape, loading, children, ...props }: PageProps & {
  area?: Area;
  /** A picture for the header's corner in place of the area's shape. */
  shape?: Shape;
  /**
   * The page's content is still being read: the page, sheet or form is drawn in its own colours with nothing on it, rather than
   * with a guess that then jumps, and its children appear once it is false. `<Screen sheet area="water" loading />`.
   */
  loading?: boolean;
}) {
  return (
    <SheetArea.Provider value={area ?? null}>
      <SheetShape.Provider value={shape}><Page {...props}>{loading ? null : children}</Page></SheetShape.Provider>
    </SheetArea.Provider>
  );
}

export const SheetShape = createContext<Shape | undefined>(undefined);

function Page({ children, scroll = true, tabs, modal, sheet, onRefresh, banner, header, footer, dock }: PageProps) {
  const color = useColors();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  // The docked bar's own height, so the page can always scroll its last item clear of it, however many rows the bar has.
  const [dockHeight, setDockHeight] = useState(DOCK_HEIGHT);
  const overlay = useContext(BottomOverlay);
  const reportDock = useContext(DockSpace);
  const docked = !!dock;
  useEffect(() => {
    if (!docked) return;
    reportDock(dockHeight);
    return () => reportDock(0);
  }, [docked, dockHeight, reportDock]);
  const under = useContext(UnderSheet);
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  // Android's window no longer shrinks for the keyboard, and iPhone's own scroll view inset neither moves a pinned footer nor
  // shows the button under a field. So every full page's body is padded by however much of it the keyboard covers.
  const body = useRef<ComponentRef<typeof View>>(null);
  const sheetScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { cover: keyboardCover, settle } = useKeyboardCover(sheet ? sheetScroll : body, sheet ? sheetScroll : scrollRef, !!sheet, modal ? insets.bottom : 0, useWindowDimensions().height - insets.top);
  const refresh = () => {
    setRefreshing(true);
    onRefresh?.().finally(() => setRefreshing(false));
  };
  // A pinned footer is lifted clear of what floats over the page, so a floating bar never covers its button; the scrolling
  // content above it then needs no room for the bar. Without a modal's own bottom edge the home indicator's inset is cleared too.
  const underFooter = footer && overlay ? overlay + (modal ? 0 : insets.bottom) : 0;
  // A page with no tab bar runs to the bottom of the screen, where a floating bar rests above the home indicator, so the page
  // clears that inset as well as the bar.
  const floating = footer ? 0 : overlay;
  // iPhone's tab bar floats over the page; Android's page ends above its own.
  const tabBar = Platform.OS === 'android' ? 0 : aboveTabBar(insets.bottom);
  const content = { flexGrow: 1, paddingHorizontal: space.lg, paddingTop: (modal || sheet) && !header ? space.lg : 0, paddingBottom: (tabs ? tabBar + space.lg : space.xxl + (floating ? insets.bottom : 0)) + (dock ? dockHeight : 0) + floating, gap: space.lg };
  if (sheet) {
    // No flex: 1 here, so a fit-to-contents sheet can measure its content. iOS adds the bottom inset to the sheet itself.
    const android = Platform.OS === 'android';
    const bottom = android ? insets.bottom + space.lg : space.lg;
    const fitted = (
      <ScrollView ref={sheetScroll} style={{ flexGrow: 0, backgroundColor: color.bg }} contentContainerStyle={{ ...content, flexGrow: 0, paddingBottom: bottom + keyboardCover }}
        keyboardShouldPersistTaps="handled" keyboardDismissMode={DRAG_CLOSES_KEYBOARD} automaticallyAdjustKeyboardInsets
        contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false}>
        {children}
        {android ? <SheetFoot scroll={sheetScroll} /> : null}
      </ScrollView>
    );
    return android ? <SheetRoom>{fitted}</SheetRoom> : fitted;
  }
  // The top edge counts for a modal too: one the phone shows full height (as when it opens first, from a link, or under another
  // sheet) would otherwise put its title under the clock.
  const edges = modal ? (['top', 'bottom'] as const) : (['top'] as const);
  return (
    <SafeAreaView testID="page" style={{ flex: 1, backgroundColor: color.bg }} edges={edges} {...hiddenUnderSheet(under)}>
      {banner}
      {header ? <View onStartShouldSetResponder={closeKeyboard} style={{ paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.md }}>{header}</View> : null}
      <View ref={body} testID="keyboard-space" onFocus={settle} style={{ flex: 1, paddingBottom: keyboardCover || underFooter }}>
        {scroll ? (
          <ScrollRefContext.Provider value={scrollRef}><FootRoom.Provider value={content.paddingBottom}>
            <Animated.ScrollView ref={scrollRef} onLayout={settle} contentContainerStyle={content} keyboardShouldPersistTaps="handled" keyboardDismissMode={DRAG_CLOSES_KEYBOARD}
              refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={color.muted} colors={[color.ink]} progressBackgroundColor={color.surface} /> : undefined}>{children}</Animated.ScrollView>
          </FootRoom.Provider></ScrollRefContext.Provider>
        ) : (
          <View style={content}>{children}</View>
        )}
        {/* A modal's safe area already clears the home indicator; on any other page the pinned footer clears it itself. */}
        {footer ? <View testID="footer" onStartShouldSetResponder={closeKeyboard} style={{ paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.md + (modal ? 0 : insets.bottom), gap: space.sm, borderTopWidth: 1, borderTopColor: color.line }}>{footer}</View> : null}
      </View>
      {dock ? <View testID="dock" onLayout={(e) => setDockHeight(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, bottom: (tabs ? tabBar : insets.bottom) + overlay }}>{dock}</View> : null}
    </SafeAreaView>
  );
}

/**
 * A small, calm pill under the status bar for a state that affects the whole app, such as being offline. Keep it to a few
 * words so it fits on one line. `onPress` makes it a button that leads to where the state can be dealt with; without it the
 * pill is a notice, read as an alert, never a button switched off. `floating` leaves out the strip behind the pill, for one laid
 * over a page rather than above it.
 */
export function WarningBanner({ message, icon = 'offline', onPress, hint, floating }: { message: string; icon?: IconName; onPress?: () => void; hint?: string; floating?: boolean }) {
  const { radius } = useTheme();
  const color = useColors();
  // Android speaks it through the live region below. iPhone has no live regions, so there it is announced when it appears or changes.
  useEffect(() => {
    if (Platform.OS === 'ios') announce(message);
  }, [message]);
  const pill = { flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: color.fill, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs } as const;
  const inside = (
    <>
      <Icon name={icon} size={14} />
      <Text variant="caption" tone="muted">{message}</Text>
    </>
  );
  return (
    // A solid strip with a hairline under it, so scrolled content passes under the pill rather than meeting it at its edge.
    <View testID="banner-strip" style={{ alignItems: 'center', paddingTop: onPress ? 0 : space.xs, ...(floating ? null : { paddingBottom: onPress ? 0 : space.sm, backgroundColor: color.bg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line }) }}>
      {onPress ? (
        // The strip itself is as tall as a finger needs: Android ignores a `hitSlop` that reaches past the parent.
        <Pressable accessible accessibilityRole="button" accessibilityLiveRegion="polite" accessibilityLabel={message} accessibilityHint={hint} onPress={onPress}
          style={({ pressed }) => ({ minHeight: touch, justifyContent: 'center', opacity: pressed ? pressFade.medium : 1 })}>
          <View style={pill}>{inside}</View>
        </Pressable>
      ) : (
        <View accessible accessibilityRole="alert" accessibilityLiveRegion="polite" accessibilityLabel={message} style={pill}>{inside}</View>
      )}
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
        {/* The panel is the same fill as a secondary button, so its controls are drawn raised, as on a block. */}
        {action ? <OnBlock.Provider value><View style={{ alignSelf: 'flex-start' }}><Button label={action.label} kind="secondary" size="sm" onPress={action.onPress} /></View></OnBlock.Provider> : null}
      </View>
      {onDismiss ? <OnBlock.Provider value><IconButton icon="close" label={dismissLabel} onPress={onDismiss} /></OnBlock.Provider> : null}
    </View>
  );
}

/** One word short enough to fit when shrunk; a longer one breaks rather than being cut off. */
const ONE_WORD = /^\S{1,14}$/;

/**
 * A page's title, an optional line under it (a string, or `RichText` runs with italic), and room on the right for one or two
 * buttons. A title of one word shrinks to stay whole beside them. At the largest text sizes the buttons go under the title.
 */
export function Header({ title, subtitle, right, hideRight = false }: {
  title: string; subtitle?: RichText; right?: ReactNode;
  /** Keep the room of what is on the right without drawing it, such as an Edit button while editing. It is taller than the title, so nothing under the header moves. */
  hideRight?: boolean;
}) {
  const stacked = useStacked();
  const side = right && hideRight ? <View testID="header-right-hidden" pointerEvents="none" style={{ opacity: 0 }} {...hiddenUnderSheet(true)}>{right}</View> : right;
  const words = (
    <View style={stacked ? undefined : { flex: 1 }}>
      {/* Already the largest text on the page, so it grows to twice its size at most; at 3x a one-word title breaks mid-word. */}
      <Text variant="title" accessibilityRole="header" maxFontSizeMultiplier={2} {...(ONE_WORD.test(title) ? oneLine : null)}>{title}</Text>
      {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
    </View>
  );
  return stacked
    ? <View testID="header-stacked" style={{ marginTop: space.sm, gap: space.sm }}>{words}{side ? <Row>{side}</Row> : null}</View>
    : <Row style={{ marginTop: space.sm }}>{words}{side}</Row>;
}

/**
 * Every sheet and form's title, with the same round close button on the right. On a `Screen` with an `area` it is a block of
 * that colour. Without a `title` only the close button shows, for a sheet whose rows name themselves. Once the sheet has
 * opened, a screen reader is moved to the title. A double tap on the close button closes one page, not the one beneath as well.
 */
export function SheetHeader({ title, subtitle, onClose, closeLabel = 'Close' }: { title?: string; subtitle?: string; onClose: () => void; closeLabel?: string }) {
  const area = useContext(SheetArea);
  const shape = useContext(SheetShape);
  const spoken = useSpokenTitle();
  const close = useOneTap(onClose);
  const row = (
    <Row>
      <View style={{ flex: 1 }}>
        {title ? <Text ref={spoken} variant="heading" accessibilityRole="header">{title}</Text> : null}
        {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
      </View>
      <IconButton icon="close" label={closeLabel} onPress={close} />
    </Row>
  );
  return area ? <Block area={area} shape={shape}>{row}</Block> : row;
}

/** A section's title against the theme's `heading`: 18 points beside 21, so it stands under a page or card title. */
const SECTION_SHARE = 6 / 7;

/**
 * A titled group of content, with an optional action on the right of the title. On a page the title is in the display face. On a
 * sheet with an area it names one field, so it keeps the text face and stays well under the sheet's own title.
 */
export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  const { heading } = useTheme().type;
  const onForm = useContext(SheetArea) !== null;
  const size = { flex: 1, fontSize: Math.round(heading.fontSize * SECTION_SHARE), lineHeight: Math.ceil(heading.lineHeight * SECTION_SHARE) };
  return (
    <View style={{ gap: space.sm }}>
      <Row style={{ minHeight: 28 }}>
        {/* In ink, a step stronger than a field's label in `muted` just under it, so a heading and a label never read as two alike. */}
        <Text variant={onForm ? 'section' : 'heading'} style={onForm ? { flex: 1 } : size} accessibilityRole="header">{title}</Text>
        {action}
      </Row>
      {children}
    </View>
  );
}

/** A text link back to the previous screen, for pushed screens without a native header. Say where it goes: "Settings". A double tap goes back one page. */
export function BackButton({ label, onPress }: { label: string; onPress: () => void }) {
  const color = useColors();
  const back = useOneTap(onPress);
  return (
    <View style={{ alignSelf: 'flex-start', marginTop: space.sm }}>
      <Pressable onPress={back} accessibilityRole="button" accessibilityLabel={`Back to ${label}`} hitSlop={12}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.xxs, minHeight: controlSize, opacity: pressed ? pressFade.strongest : 1 })}>
        <ArrowAtEdge edge="left" size={20}><Chevron direction="left" size={20} tint={color.accent} /></ArrowAtEdge>
        <Text variant="bodyStrong" tone="accent">{label}</Text>
      </Pressable>
    </View>
  );
}

/** Previous and next arrows around a label, such as a day, with a quiet `detail` close under it, such as its date. Leave out a handler to hide that arrow. */
export function Pager({ label, detail, onPrevious, onNext, previousLabel = 'Previous', nextLabel = 'Next' }: {
  label: string; detail?: string; onPrevious?: () => void; onNext?: () => void; previousLabel?: string; nextLabel?: string;
}) {
  const color = useColors();
  const slot = (direction: 'left' | 'right', a11y: string, onPress?: () => void) =>
    onPress ? <IconButton icon={<Chevron direction={direction} tint={color.ink} />} label={a11y} onPress={onPress} /> : <View style={{ width: controlSize }} />;
  return (
    <Row>
      {slot('left', previousLabel, onPrevious)}
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" align="center">{label}</Text>
        {detail ? <Text variant="secondary" tone="muted" align="center">{detail}</Text> : null}
      </View>
      {slot('right', nextLabel, onNext)}
    </Row>
  );
}
