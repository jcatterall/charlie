import { useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Keyboard, Modal, Platform, Pressable, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { initialWindowMetrics, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { duration, rowHeight, SheetArea, space, spring, useColors, useStill, type Area, useTheme } from '../theme';
import { Block } from './Block';
import { useHoldAround } from './DoubleTap';
import { PanelHost, useGivesWay } from './givesWay';
import { SheetShape, useSpokenTitle } from './layout';
import { ListGroup } from './lists';
import { Button, Icon, Text, type IconName } from './primitives';
import { SlideUp } from './SlideUp';
import { thrown, throwMs } from './throw';

export type Choice = {
  label: string; onPress: () => void; danger?: boolean;
  /** The one most people will want, drawn as the page's main button. */
  main?: boolean;
};

/**
 * A short question with a full-width button for each answer and Cancel last, in a panel that slides up from the bottom, drawn
 * the same on both phones instead of the system dialog. For a choice of scope ("Change which dates?") or an action Undo cannot
 * put right, such as a permanent delete. Everyday actions never ask: they save, then offer Undo on a toast.
 *
 * It closes any open keyboard as it opens, and moves a screen reader to its question. The dimmed page above it closes it on a
 * tap, and dragging the panel down does too. The page is no stop for a screen reader: Cancel, VoiceOver's two-finger scrub and Android's back
 * close it there.
 */
export function ChoiceSheet({ title, message, area, choices, cancelLabel = 'Cancel', visible, onClose, onCancel }: {
  title: string;
  /** What the choice does, in a sentence or two under the title. */
  message?: string;
  /** Puts the title and message on that area's block, as a sheet's own title is. Without it, that of the sheet it is asked on. */
  area?: Area;
  choices: Choice[]; cancelLabel?: string; visible: boolean;
  /** Hides the sheet. Called first whichever way it closes, before a choice acts. */
  onClose: () => void;
  /** Called after onClose when the sheet is left without a choice: Cancel, a tap above the sheet, or Android's back. */
  onCancel?: () => void;
}) {
  const cancel = () => { onClose(); onCancel?.(); };
  const spoken = useSpokenTitle(visible);
  const on = { area: useContext(SheetArea), shape: useContext(SheetShape) };
  const block = area ? { area } : on.area && { area: on.area, shape: on.shape };
  const heading = (
    <View style={{ gap: space.xs }}>
      <Text ref={spoken} variant="heading" accessibilityRole="header">{title}</Text>
      {message ? <Text tone="muted">{message}</Text> : null}
    </View>
  );
  return (
    <SheetModal visible={visible} onCancel={cancel} cancelLabel={cancelLabel}>
      <View style={{ marginBottom: space.sm }}>{block ? <Block {...block} corner={!message}>{heading}</Block> : heading}</View>
      {choices.map((c) => (
        <Button key={c.label} label={c.label} kind={c.danger ? 'destructive' : c.main ? 'primary' : 'secondary'} onPress={() => { onClose(); c.onPress(); }} />
      ))}
    </SheetModal>
  );
}

/** A panel let go of this far down its own height closes; sooner than that it goes back. */
const DRAGGED_AWAY = 1 / 3;
/** A flick down this fast, in points a second, closes it however short it was. */
const FLICK = 800;

/**
 * The panel both sheets share: the dimmed page, the slide up and Cancel as its last button. Left without a choice, it slides back
 * down the way it came, and it can be dragged down by a finger. With Reduce Motion on it comes and goes at once.
 *
 * A choice closes it as the phone does, at once. A choice often opens another sheet, and an iPhone shows no second one while the
 * first is still up, so nothing here may hold on to the screen. A panel on its way out takes no taps.
 *
 * It is left without a choice when its page is no longer in front (`useGivesWay`). It fades then, because a page about to open over it
 * waits for that fade to end.
 */
function SheetModal({ visible, onCancel, cancelLabel, children }: { visible: boolean; onCancel: () => void; cancelLabel: string; children: ReactNode }) {
  const { radius } = useTheme();
  const color = useColors();
  const still = useStill();
  // Set once it is left without a choice, and `gone` once it has also slid away. A finger that threw it has already sent it on its way, in `ms`.
  const [exit, setExit] = useState<{ gone?: boolean; ms?: number } | null>(null);
  const [was, setWas] = useState(visible);
  if (was !== visible) {
    setWas(visible);
    if (visible) setExit(null);
  }
  const going = !visible && !!exit && !exit.gone;
  const away = useGivesWay(visible || going, () => { if (visible) onCancel(); });
  useHoldAround(visible);
  const drop = useSharedValue(0);
  const height = useSharedValue(0);
  const from = useSharedValue(0);
  // An open keyboard would stay up over the panel's buttons.
  useEffect(() => {
    if (!visible) return;
    Keyboard.dismiss();
    drop.set(0);
  }, [visible, drop]);
  useEffect(() => {
    if (!exit || exit.gone) return;
    const { ms = duration.quick } = exit;
    // The screen may keep it open after all.
    if (visible) drop.set(withSpring(0, spring.move));
    else if (exit.ms === undefined) drop.set(withTiming(height.get(), { duration: ms, easing: Easing.in(Easing.quad) }));
    // A timer rather than the animation's own end, which a phone may never report: an unseen panel left up would block the app.
    const timer = setTimeout(() => setExit(visible ? null : { gone: true }), visible ? 0 : ms);
    return () => clearTimeout(timer);
  }, [exit, visible, drop, height]);
  const leave = (ms?: number) => {
    if (going) return;
    if (!still) setExit({ ms });
    onCancel();
  };
  const cancel = () => leave();
  // On the web a mouse let go over a button would also press it, and there is a page to click on.
  const drag = Gesture.Pan().withTestId('sheet-drag').enabled(Platform.OS !== 'web').activeOffsetY(10).failOffsetX([-20, 20])
    .onStart(() => { from.set(drop.get()); })
    .onUpdate((e) => { drop.set(Math.max(0, from.get() + e.translationY)); })
    .onEnd((e, ok) => {
      // Also called when the phone takes the touch away, which `onFinalize` puts right.
      if (!ok) return;
      const down = drop.get();
      if (down > height.get() * DRAGGED_AWAY || (down > 0 && e.velocityY > FLICK)) {
        const rest = Math.max(0, height.get() - down);
        const ms = throwMs(rest, e.velocityY, duration.quick);
        if (!still) drop.set(withTiming(height.get(), { duration: ms, easing: thrown }));
        runOnJS(leave)(ms);
      } else drop.set(still ? 0 : withSpring(0, { ...spring.move, velocity: e.velocityY }));
    })
    .onFinalize((_e, ok) => { if (!ok && drop.get() > 0) drop.set(still ? 0 : withSpring(0, spring.move)); });
  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: drop.get() }] }));
  const dim = useAnimatedStyle(() => ({ opacity: height.get() ? Math.max(0, 1 - drop.get() / height.get()) : 1 }));
  return (
    // Once the panel has slid away, a fade of the window's own would only hold the page's taps up. Android draws a new window when this changes, so there it stays.
    <PanelHost><Modal visible={(visible || going) && !away} transparent animationType={still || (exit && Platform.OS !== 'android') ? 'none' : 'fade'} statusBarTranslucent navigationBarTranslucent onRequestClose={cancel}>
      {/* The page's own insets count its tab bar, which this covers. */}
      <SafeAreaProvider testID="choice-room" initialMetrics={initialWindowMetrics}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <Animated.View testID="choice-scrim" pointerEvents="none" style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: color.scrim }, dim]} />
          <Pressable testID="choice-backdrop" accessible={false} importantForAccessibility="no" accessibilityElementsHidden onPress={cancel} style={{ flex: 1 }} />
          <SlideUp testID="choice-rise">
            <GestureDetector gesture={drag}>
              <Animated.View testID="choice-panel" accessibilityViewIsModal={!going} onAccessibilityEscape={cancel} onLayout={(e) => height.set(e.nativeEvent.layout.height)}
                pointerEvents={visible ? 'auto' : 'none'} accessibilityElementsHidden={going} importantForAccessibility={going ? 'no-hide-descendants' : 'auto'}
                style={[{ backgroundColor: color.bg, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, padding: space.lg, gap: space.sm }, moved]}>
                <View testID="choice-grabber" style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 2.5, marginTop: -space.sm, backgroundColor: color.subtle }} />
                {children}
                <Foot><Button label={cancelLabel} kind="quiet" onPress={cancel} /></Foot>
              </Animated.View>
            </GestureDetector>
          </SlideUp>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </Modal></PanelHost>
  );
}

/** Keeps the last button clear of the home bar, or Android's navigation buttons. */
function Foot({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View testID="choice-foot" style={{ paddingBottom: insets.bottom }}>{children}</View>;
}

export type SheetAction = {
  label: string; onPress: () => void;
  icon?: IconName;
  /** Something that deletes or removes: drawn in the danger colour. Ask first, with `useConfirm`, if Undo cannot put it back. */
  danger?: boolean;
};

/**
 * The things that can be done to one item, as a list that slides up from a "More" button: a symbol and two or three words
 * each, Cancel last. Use it when a row or card has more actions than fit beside it; a page's one main action still has its
 * own button. Each action closes the sheet, then acts.
 */
export function ActionSheet({ title, actions, cancelLabel = 'Cancel', visible, onClose }: {
  /** What the actions apply to, such as the item's name. */
  title?: string;
  actions: SheetAction[]; cancelLabel?: string; visible: boolean; onClose: () => void;
}) {
  const color = useColors();
  const spoken = useSpokenTitle(visible);
  return (
    <SheetModal visible={visible} onCancel={onClose} cancelLabel={cancelLabel}>
      {title ? <Text ref={spoken} variant="heading" accessibilityRole="header">{title}</Text> : null}
      <ListGroup>
        {actions.map((a) => (
          <Pressable key={a.label} onPress={() => { onClose(); a.onPress(); }} accessibilityRole="button" accessibilityLabel={a.label}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: space.sm,
              backgroundColor: pressed ? color.fill : 'transparent' })}>
            {a.icon ? <Icon name={a.icon} size={20} tint={a.danger ? color.danger : color.ink} /> : null}
            <Text variant="bodyStrong" tone={a.danger ? 'danger' : 'ink'} style={{ flex: 1 }}>{a.label}</Text>
          </Pressable>
        ))}
      </ListGroup>
    </SheetModal>
  );
}

export type Question = {
  title: string; message?: string; area?: Area; confirm: string; cancelLabel?: string;
  /** A question about something that takes nothing away, such as turning reminders on. Its answer is the main button, not a red one. */
  harmless?: boolean;
};

/** A question still unanswered this long after it was asked, when its page asks again, is one the phone never showed. */
const NEVER_SHOWN_MS = 1000;

/**
 * Asks before something is deleted for good. `ask` opens a `ChoiceSheet` with one answer, red unless `harmless`, and resolves true for it, false
 * for Cancel, and when it is taken away unanswered: its page is covered or removed, or another is asked.
 * Render `sheet` once anywhere in the screen. The sheet keeps its words while it goes.
 *
 *   const [ask, sheet] = useConfirm();
 *   if (!(await ask({ title: 'Delete this entry?', message: 'It cannot be undone.', confirm: 'Delete entry' }))) return;
 */
export function useConfirm(): [(question: Question) => Promise<boolean>, ReactNode] {
  const [shown, setShown] = useState<Question & { visible: boolean; answer: (yes: boolean) => void } | null>(null);
  const waiting = useRef<((yes: boolean) => void) | null>(null);
  const askedAt = useRef<number | null>(null);
  const [tries, setTries] = useState(0);
  const ask = useCallback((question: Question) => new Promise<boolean>((resolve) => {
    const now = performance.now();
    // An iPhone may drop a window without a word, such as over its own Share sheet, and would go on taking this for one it is showing. So it is drawn afresh.
    if (askedAt.current != null && now - askedAt.current > NEVER_SHOWN_MS) setTries((n) => n + 1);
    waiting.current?.(false);
    askedAt.current = now;
    const answer = (yes: boolean) => {
      if (waiting.current === answer) askedAt.current = null;
      resolve(yes);
    };
    waiting.current = answer;
    setShown({ ...question, visible: true, answer });
  }), []);
  useEffect(() => () => {
    waiting.current?.(false);
    setShown((s) => s && { ...s, visible: false });
  }, []);
  const sheet = shown ? (
    <ChoiceSheet key={tries} visible={shown.visible} title={shown.title} message={shown.message} area={shown.area} cancelLabel={shown.cancelLabel}
      choices={[{ label: shown.confirm, danger: !shown.harmless, main: shown.harmless, onPress: () => shown.answer(true) }]}
      onClose={() => setShown((s) => (s?.answer === shown.answer ? { ...s, visible: false } : s))} onCancel={() => shown.answer(false)} />
  ) : null;
  return [ask, sheet];
}
