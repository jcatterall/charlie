import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { mix, pressFade, radius, SETTLE, space, touch, useColors, type Area, type Shape } from '../theme';
import { MarkBadge } from './Mark';
import { Text } from './primitives';

const TOAST_BADGE = 44;
const TOAST_ACTION_H = 36;

/** How long a toast stays by default, which is the time there is to undo. */
export const TOAST_LIFE_MS = 8000;

export type ToastAction = { label: string; onPress: () => void };

/**
 * The bar that says what just happened, with the area's badge and up to two actions such as Undo. With `lifeMs` a thin line
 * drains along its foot to show the time left; with Reduce Motion on the line is left out and the bar simply appears.
 */
export function ToastBar({ message, detail, area, shape, actions, bottom, lifeMs }: {
  message: string; detail?: string; area?: Area; shape?: Shape; actions: ToastAction[]; bottom?: number; lifeMs?: number;
}) {
  const color = useColors();
  const still = useReducedMotion();
  const left = useSharedValue(1);
  useEffect(() => {
    if (lifeMs && !still) left.set(withTiming(0, { duration: lifeMs, easing: Easing.linear }));
  }, [left, lifeMs, still]);
  const drain = useAnimatedStyle(() => ({ transform: [{ scaleX: left.get() }] }));
  const bar = (
    <Animated.View entering={still ? undefined : FadeInDown.springify(450).dampingRatio(SETTLE)} accessibilityLiveRegion="polite"
      style={{ backgroundColor: color.primary, borderRadius: radius.lg, padding: space.sm, paddingRight: space.md, minHeight: TOAST_BADGE + space.sm * 2, overflow: 'hidden',
        flexDirection: 'row', alignItems: 'center', gap: space.md, shadowColor: color.shadow, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
      {area ? <Animated.View entering={still ? undefined : ZoomIn.springify(450).dampingRatio(SETTLE).delay(80)}><MarkBadge area={area} shape={shape} size={TOAST_BADGE} /></Animated.View> : <View style={{ width: space.xs }} />}
      <View style={{ flex: 1 }}>
        <Text variant="secondary" weight="700" tone="onPrimary">{message}</Text>
        {detail ? <Text variant="caption" style={{ color: mix(color.onPrimary, color.primary, 0.25) }}>{detail}</Text> : null}
      </View>
      {actions.map((a) => (
        <Pressable key={a.label} onPress={a.onPress} hitSlop={(touch - TOAST_ACTION_H) / 2} accessibilityRole="button"
          style={({ pressed }) => ({ minHeight: TOAST_ACTION_H, paddingHorizontal: space.md, borderRadius: radius.pill, justifyContent: 'center',
            backgroundColor: mix(color.primary, color.onPrimary, 0.16), opacity: pressed ? pressFade.medium : 1 })}>
          <Text variant="secondary" weight="700" tone="onPrimary">{a.label}</Text>
        </Pressable>
      ))}
      {lifeMs && !still ? (
        <Animated.View testID="toast-time-left" pointerEvents="none"
          style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: mix(color.primary, color.onPrimary, 0.45), transformOrigin: 'left' }, drain]} />
      ) : null}
    </Animated.View>
  );
  if (bottom == null) return bar;
  return <View style={{ position: 'absolute', left: space.lg, right: space.lg, bottom }}>{bar}</View>;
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
 * actions happen at once and the toast offers Undo. `offset` lifts it clear of a tab bar. A screen reader announces each toast,
 * and while one is on, toasts stay three times as long.
 */
export function ToastProvider({ children, offset = 72, lifeMs = TOAST_LIFE_MS }: { children: ReactNode; offset?: number; lifeMs?: number }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<Shown | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const count = useRef(0);
  const reader = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then((on) => { reader.current = on; }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', (on) => { reader.current = on; });
    return () => {
      sub.remove();
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const show = useCallback((t: ToastInput) => {
    const key = ++count.current;
    setToast({ ...t, key });
    AccessibilityInfo.announceForAccessibility(t.detail ? `${t.message}. ${t.detail}` : t.message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast((now) => (now?.key === key ? null : now)), reader.current ? lifeMs * 3 : lifeMs);
  }, [lifeMs]);

  const actions: ToastAction[] = toast ? [
    ...(toast.undo ? [{ label: 'Undo', onPress: () => {
      const undo = toast.undo!;
      setToast(null);
      Promise.resolve().then(undo).catch(() => show({ message: 'Could not undo' }));
    } }] : []),
    ...(toast.actions ?? []).map((a) => ({ label: a.label, onPress: () => { setToast(null); a.onPress(); } })),
  ] : [];

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast ? (
        <ToastBar key={toast.key} message={toast.message} detail={toast.detail} area={toast.area} shape={toast.shape} lifeMs={lifeMs}
          actions={actions} bottom={insets.bottom + offset} />
      ) : null}
    </ToastContext.Provider>
  );
}
