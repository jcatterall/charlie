import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, Pressable, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, FadeInDown, FadeOutDown, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { duration, mix, pressFade, space, spring, touch, useColors, useStill, type Area, type Shape, useTheme } from '../theme';
import { announce } from './announce';
import { spokenActions } from './Block';
import { useKeyboardHeight } from './keyboard';
import { MarkBadge } from './Mark';
import { Text } from './primitives';
import { DOUBLE_TAP_MS, useSwapGuard } from './taps';
import { thrown, throwMs } from './throw';

const TOAST_BADGE = 44;
const TOAST_ACTION_H = 36;
/** The least room its words are given beside the buttons, at normal text size. With less, the buttons take a row of their own. */
const TOAST_WORDS = 64;
/** How far down a toast is pulled before letting go takes it away; sideways it is a third of the bar's width. */
const TOAST_SWIPE_DOWN = 40;
/** A flick this fast, in points a second, takes the toast away however short it was. */
const TOAST_FLICK = 600;

/** Dropping away as it came up. The app has already forgotten a leaving toast, so nothing on it can be pressed. */
const LEAVES = FadeOutDown.duration(duration.leave);

/** How long a toast stays by default, which is the time there is to undo. */
export const TOAST_LIFE_MS = 8000;

export type ToastAction = { label: string; onPress: () => void };

/** Whether a pan that ended at `x`, `y` with speed `vx`, `vy` takes the toast away, and which way it leaves. Up never does. */
function toastSwipe(x: number, y: number, vx: number, vy: number, width: number): 'left' | 'right' | 'down' | null {
  'worklet';
  if (Math.abs(x) >= Math.abs(y)) {
    // A flick only counts the way the bar was already going, so a finger that reverses to bring it back does not throw it.
    if (Math.abs(x) > width / 3 || (Math.abs(vx) > TOAST_FLICK && vx * x > 0)) return x < 0 ? 'left' : 'right';
    return null;
  }
  return y > TOAST_SWIPE_DOWN || (y > 0 && vy > TOAST_FLICK) ? 'down' : null;
}

/** True while VoiceOver or TalkBack is on, kept up to date. Anything that goes away by itself must wait for a person using one. */
export function useScreenReader(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    // A web page cannot tell, and react-native-web answers yes for everyone, which would keep every toast up for ever.
    if (Platform.OS === 'web') return;
    let live = true;
    AccessibilityInfo.isScreenReaderEnabled().then((now) => { if (live) setOn(now); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => { live = false; sub.remove(); };
  }, []);
  return on;
}

/**
 * Ends something that goes away by itself: calls `onEnd` once `lifeMs` has passed for the thing named by `id`. While `held`
 * the clock is stopped, and letting go starts it again from full, so a toast under a sheet or read by a screen reader never
 * runs out unseen. A new `id` starts a new life.
 */
export function useLife(id: number | string | null | undefined, lifeMs: number, held: boolean, onEnd: () => void) {
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  useEffect(() => {
    if (id == null || held) return;
    const timer = setTimeout(() => end.current(), lifeMs);
    return () => clearTimeout(timer);
  }, [id, held, lifeMs]);
}

/**
 * The dark bar that says what just happened: the area's badge, the message, an optional second line, and up to two buttons
 * such as Undo. With `lifeMs` a thin line drains along its foot to show the time left; with Reduce Motion on the line is left
 * out and the bar simply appears.
 * It is spoken when it appears on both phones ("Entry saved. Undo available"), and its message offers each button, and
 * Dismiss, as a screen reader's actions. Pass `bottom` to float it above a tab bar.
 * With `onDismiss` it can be swiped away, down or to either side: it follows the finger, and leaves past a third of its
 * width, 40 points down or a flick, as fast as it was thrown; a shorter drag springs back. A swipe only ever calls `onDismiss`, never a button.
 * Swiping needs a `GestureHandlerRootView` around the app.
 */
export function ToastBar({ message, detail, area, shape, actions, bottom, lifeMs, onDismiss }: {
  message: string; detail?: string; area?: Area; shape?: Shape; actions: ToastAction[]; bottom?: number; lifeMs?: number;
  /** Takes the bar away, for a swipe, a screen reader's Dismiss action and VoiceOver's two-finger scrub. */
  onDismiss?: () => void;
}) {
  const { radius, elevation } = useTheme();
  const color = useColors();
  const still = useStill();
  const { fontScale } = useWindowDimensions();
  const left = useSharedValue(1);
  useEffect(() => {
    // A countdown that was held starts again from full.
    left.set(1);
    if (lifeMs && !still) left.set(withTiming(0, { duration: lifeMs, easing: Easing.linear }));
  }, [left, lifeMs, still]);
  const canUndo = actions.some((a) => a.label === 'Undo');
  useEffect(() => {
    // Android's live region does not speak a view as it first appears, and iPhone has none, so the bar is announced on both.
    // Queued, so it waits for what the screen reader is already saying as a sheet closes.
    announce(`${message}.${canUndo ? ' Undo available' : ''}`);
  }, [message, canUndo]);
  const drain = useAnimatedStyle(() => ({ transform: [{ scaleX: left.get() }] }));
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const fade = useSharedValue(1);
  const width = useSharedValue(320);
  // The axis is chosen by the first movement and kept, so the bar slides one way and not diagonally.
  const axis = useSharedValue<'x' | 'y' | null>(null);
  const from = useSharedValue({ x: 0, y: 0 });
  // Once a finger has thrown the bar away it is on its way out, and takes no more taps.
  const [away, setAway] = useState(false);
  const dismiss = useRef(onDismiss);
  useEffect(() => { dismiss.current = onDismiss; });
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(leaving.current), []);
  const throwAway = useCallback((ms: number) => {
    setAway(true);
    // The same call as when its time runs out. The provider keys it by its toast, so a newer toast is never the one dismissed.
    leaving.current = setTimeout(() => dismiss.current?.(), ms);
  }, []);
  // It runs beside the finger rather than with the rest of the app, which is busiest just after a save.
  // `throwAway` reads its refs only once a finger lets go, never during render.
  /* eslint-disable react-hooks/refs */
  const swipe = useMemo(() => {
    const back = (speedX: number, speedY: number) => {
      'worklet';
      x.set(still ? 0 : withSpring(0, { ...spring.arrive, velocity: speedX }));
      y.set(still ? 0 : withSpring(0, { ...spring.arrive, velocity: speedY }));
    };
    // Ten points before it starts, so a tap on a button is still a tap. An upward drag is not a swipe at all.
    return Gesture.Pan().withTestId('toast-swipe').enabled(!away).activeOffsetX([-10, 10]).activeOffsetY(10)
      .onStart(() => {
        axis.set(null);
        // A bar still springing back is caught where it is.
        from.set({ x: x.get(), y: y.get() });
      })
      .onUpdate((e) => {
        // Android measures from where the swipe started, so its first update has not moved yet and says nothing of the direction.
        if (axis.get() === null && !e.translationX && !e.translationY) return;
        if (axis.get() === null) axis.set(Math.abs(e.translationX) >= Math.abs(e.translationY) ? 'x' : 'y');
        const side = axis.get() === 'x';
        x.set(side ? from.get().x + e.translationX : 0);
        y.set(side ? 0 : Math.max(0, from.get().y + e.translationY));
      })
      .onEnd((e, ok) => {
        // Also called when the phone takes the touch away, which `onFinalize` puts right.
        if (!ok) return;
        const side = axis.get() === 'x';
        const way = toastSwipe(x.get(), y.get(), e.velocityX, e.velocityY, width.get());
        if (!way) return back(side ? e.velocityX : 0, side ? 0 : e.velocityY);
        if (still) return runOnJS(throwAway)(0);
        const far = width.get() * 1.2;
        const ms = way === 'down' ? throwMs(120, e.velocityY, duration.leave) : throwMs(far - Math.abs(x.get()), e.velocityX, duration.leave);
        const out = { duration: ms, easing: thrown };
        if (way === 'down') y.set(withTiming(y.get() + 120, out));
        else x.set(withTiming(way === 'left' ? -far : far, out));
        fade.set(withTiming(0, out));
        runOnJS(throwAway)(ms);
      })
      // Taken over by something else, such as a call coming in.
      .onFinalize((_e, ok) => { if (!ok && (x.get() || y.get())) back(0, 0); });
  }, [x, y, fade, axis, from, width, still, away, throwAway]);
  /* eslint-enable react-hooks/refs */
  const moved = useAnimatedStyle(() => ({ opacity: fade.get(), transform: [{ translateX: x.get() }, { translateY: y.get() }] }));
  const bar = (
    <Animated.View entering={still ? undefined : FadeInDown.springify(spring.arrive.duration).dampingRatio(spring.arrive.dampingRatio)} exiting={still || away ? undefined : LEAVES} onAccessibilityEscape={onDismiss}
      style={{ backgroundColor: color.bar, borderRadius: radius.lg, borderWidth: 1, borderColor: mix(color.bar, color.onBar, 0.2), padding: space.sm, paddingRight: space.md,
        minHeight: TOAST_BADGE + space.sm * 2, overflow: 'hidden', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', gap: space.md, shadowColor: color.shadow, ...elevation.float }}>
      {area ? <Animated.View entering={still ? undefined : ZoomIn.springify(spring.arrive.duration).dampingRatio(spring.arrive.dampingRatio).delay(80)}><MarkBadge area={area} shape={shape} size={TOAST_BADGE} /></Animated.View> : <View style={{ width: space.xs }} />}
      <View accessible accessibilityLabel={[message, detail].filter(Boolean).join('. ')} style={{ flex: 1, minWidth: TOAST_WORDS * (fontScale || 1) }}
        {...spokenActions([...actions, onDismiss ? { label: 'Dismiss', onPress: onDismiss } : null])}>
        <Text variant="secondary" weight="700" tone="onBar">{message}</Text>
        {detail ? <Text variant="caption" style={{ color: mix(color.onBar, color.bar, 0.25) }}>{detail}</Text> : null}
      </View>
      {actions.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: space.md, marginLeft: 'auto' }}>
          {actions.map((a) => (
            <Pressable key={a.label} onPress={a.onPress} hitSlop={(touch - TOAST_ACTION_H) / 2} accessibilityRole="button"
              style={({ pressed }) => ({ minHeight: TOAST_ACTION_H, paddingHorizontal: space.md, borderRadius: radius.pill, justifyContent: 'center',
                backgroundColor: mix(color.bar, color.onBar, 0.16), opacity: pressed ? pressFade.medium : 1 })}>
              <Text variant="secondary" weight="700" tone="onBar">{a.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {lifeMs && !still ? (
        <Animated.View testID="toast-time-left" pointerEvents="none"
          style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: mix(color.bar, color.onBar, 0.45), transformOrigin: 'left' }, drain]} />
      ) : null}
    </Animated.View>
  );
  // The swipe moves a view of its own, because the bar's own transform belongs to its entering animation.
  const held = (
    <Animated.View testID="toast-swipe-bar" pointerEvents={away ? 'none' : 'auto'} onLayout={(e) => width.set(e.nativeEvent.layout.width)}
      style={[bottom == null ? null : { position: 'absolute', left: space.lg, right: space.lg, bottom }, moved]}>{bar}</Animated.View>
  );
  return onDismiss ? <GestureDetector gesture={swipe}>{held}</GestureDetector> : held;
}

export type ToastInput = {
  /** What happened, in a few words: "Entry saved". */
  message: string;
  detail?: string;
  area?: Area;
  shape?: Shape;
  /** Puts things back. Shows an Undo button; if it rejects, a "Could not undo" toast follows. */
  undo?: () => void | Promise<unknown>;
  /** Other actions, after Undo. Keep to one: a toast holds two buttons at most. */
  actions?: ToastAction[];
};

type Shown = ToastInput & { key: number };
const ToastContext = createContext<(t: ToastInput) => void>(() => {});

/** Shows a toast: `const toast = useToast(); toast({ message: 'Entry saved', area: 'water', undo: () => remove(id) })`. */
export function useToast() {
  return useContext(ToastContext);
}

/**
 * Shows one toast at a time above the bottom of the screen. This is the app's replacement for "Are you sure?": everyday
 * actions happen at once and the toast offers Undo. `offset` lifts it clear of a tab bar, and it rests above an open keyboard.
 * A toast can be swiped away. A double tap on what raised it never presses its button, and one on its button never reaches what
 * is under it.
 * It stays `lifeMs`, or longer where the phone's own setting asks for more time (Android's "Time to take action"). Its time
 * only runs while it can be used: not while `held`, as under a sheet that covers it, and, with a screen reader on, a toast
 * with a button stays until it is used, dismissed or replaced, because finding it and its Undo takes longer than any fixed time.
 */
export function ToastProvider({ children, offset = 72, lifeMs = TOAST_LIFE_MS, held = false }: {
  children: ReactNode; offset?: number; lifeMs?: number;
  /** Stops the toast's clock while something covers it; it starts again from full when let go. */
  held?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const bottom = Math.max(insets.bottom + offset, keyboard ? keyboard + space.sm : 0);
  const [toast, setToast] = useState<Shown | null>(null);
  const [life, setLife] = useState(lifeMs);
  const count = useRef(0);
  const screenReader = useScreenReader();

  const show = useCallback((t: ToastInput) => {
    const key = ++count.current;
    setToast({ ...t, key });
    // Never shorter than the app's own time; a phone with no such setting, iPhone included, gives the same time back.
    // The person's own setting, which only Android has; the web has no such function.
    if (Platform.OS === 'web') return;
    AccessibilityInfo.getRecommendedTimeoutMillis(lifeMs).then((ms) => setLife(Math.max(lifeMs, ms))).catch(() => setLife(lifeMs));
  }, [lifeMs]);

  // The place a toast has just left still takes taps for a moment, so none reaches what was under it.
  const height = useRef(0);
  const [left, setLeft] = useState<{ bottom: number; height: number } | null>(null);
  useEffect(() => {
    if (!left) return;
    const timer = setTimeout(() => setLeft(null), DOUBLE_TAP_MS);
    return () => clearTimeout(timer);
  }, [left]);
  const clear = () => {
    setToast(null);
    setLeft({ bottom, height: height.current });
  };
  const settled = useSwapGuard(toast?.key ?? null);
  const press = (then: () => void) => {
    if (!settled()) return;
    clear();
    then();
  };
  const actions: ToastAction[] = toast ? [
    ...(toast.undo ? [{ label: 'Undo', onPress: () => press(() => { Promise.resolve().then(toast.undo).catch(() => show({ message: 'Could not undo' })); }) }] : []),
    ...(toast.actions ?? []).map((a) => ({ label: a.label, onPress: () => press(a.onPress) })),
  ] : [];
  const waiting = held || (screenReader && !!toast && (!!toast.undo || !!toast.actions?.length));
  useLife(toast?.key, life, waiting, clear);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast ? (
        <View testID="toast-place" pointerEvents="box-none" onLayout={(e) => { height.current = e.nativeEvent.layout.height; }}
          style={{ position: 'absolute', left: space.lg, right: space.lg, bottom }}>
          <ToastBar key={toast.key} message={toast.message} detail={toast.detail} area={toast.area} shape={toast.shape} lifeMs={waiting ? undefined : life}
            actions={actions} onDismiss={() => setToast(null)} />
        </View>
      ) : null}
      {/* Android leaves out a view that draws nothing, which would let the tap through, unless it is not collapsable. */}
      {left ? <View testID="toast-left" collapsable={false} accessible={false} importantForAccessibility="no" style={{ position: 'absolute', left: space.lg, right: space.lg, ...left }} /> : null}
    </ToastContext.Provider>
  );
}
