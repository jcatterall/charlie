import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, BackHandler, Platform, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { touchLanded } from './afterTyping';
import { DOUBLE_TAP_MS } from './taps';
import { useScreenReader } from './toast';

/** Sooner than anyone can see a page that has just come up and tap something on it on purpose. */
const NEW_PAGE_MS = 300;
/**
 * How far from the first tap the second of a double tap can land: 64 points is about 10 mm, the width of a fingertip, each way.
 * An iPhone measures a touch in a sheet from the sheet's own top, so there only the distance across is known, and any height is near.
 */
const NEAR = 64;
const anyHeight = () => Platform.OS === 'ios';

type Spot = { x: number; y: number; time: number };
const isNear = (spot: Spot, { nativeEvent: { pageX, pageY } }: GestureResponderEvent) =>
  Math.hypot(pageX - spot.x, anyHeight() ? 0 : pageY - spot.y) <= NEAR;

const Hold = createContext((_forMs?: number) => {});
/**
 * Holds off the second tap of a double tap as a page change does, for something that opens or closes over a page without being one.
 * Does nothing outside a `DoubleTapShield`. `forMs` is how long every touch is held off, for a first tap that was not in the app, so where it landed is not known.
 */
export const useHoldTouches = () => useContext(Hold);

/** The same for a `Modal` of your own, as it opens and as it closes. */
export function useHoldAround(open: boolean) {
  const hold = useHoldTouches();
  const before = useRef(false);
  useLayoutEffect(() => {
    if (before.current !== open) hold();
    before.current = open;
  }, [open, hold]);
}

/**
 * Wraps the whole app, so the second tap of a double tap does nothing when its first opened or closed a sheet or form: it would
 * otherwise land on what is beneath, such as a row's Delete, or on the dimmed page, which closes a sheet just opened.
 * `page` is the page in front, and `guarded` says which pages are sheets and forms. Nothing shows, and nothing waits for it.
 * Every `ChoiceSheet`, `ActionSheet` and `useConfirm` question inside it is guarded in the same way, with nothing to add.
 * It holds off every touch while the page is too new to have been seen, then only those near the first tap.
 *
 * It holds off touches only, so a keyboard's and a switch's actions still work. With a screen reader on it is off altogether, as a
 * double tap is then one action. After a sheet or form closes, a second press of Android's Back is held off too, which would leave the app,
 * and after a question closes, one which would close the sheet under it.
 */
export function DoubleTapShield({ page, guarded, children }: { page: string; guarded: (page: string) => boolean; children: ReactNode }) {
  const screenReader = useScreenReader();
  const touched = useRef<Spot>({ x: 0, y: 0, time: -Infinity });
  const [before, setBefore] = useState(page);
  const [held, setHeld] = useState<{ near?: Spot; forMs?: number } | null>(null);
  // Set while drawing, not in an effect, so the shield is there in the same frame as the page it covers.
  if (page !== before) {
    setBefore(page);
    if (!screenReader && (guarded(page) || guarded(before))) setHeld({});
  }

  useLayoutEffect(() => {
    if (!held) return;
    const first = held.near ?? touched.current;
    const left = () => first.time + DOUBLE_TAP_MS - performance.now();
    const timer = held.near ? setTimeout(() => setHeld(null), left()) : setTimeout(() => setHeld(left() > 0 ? { near: first } : null), held.forMs ?? NEW_PAGE_MS);
    // A timer may not run while the app is away, and nobody is halfway through a double tap on coming back.
    const app = AppState.addEventListener('change', (s) => { if (s !== 'active') setHeld(null); });
    return () => {
      clearTimeout(timer);
      app.remove();
    };
  }, [held]);

  const holdBack = useCallback(() => {
    const now = performance.now();
    // Android's own Back is not a touch in the app, so with none just before, what closed was closed by it and the first press was now.
    const first = now - touched.current.time < DOUBLE_TAP_MS ? touched.current.time : now;
    const back = BackHandler.addEventListener('hardwareBackPress', () => true);
    const timer = setTimeout(() => back.remove(), first + DOUBLE_TAP_MS - now);
    return () => {
      clearTimeout(timer);
      back.remove();
    };
  }, []);

  const last = useRef(page);
  useLayoutEffect(() => {
    const from = last.current;
    last.current = page;
    if (screenReader || !guarded(from) || guarded(page)) return;
    return holdBack();
  }, [page, guarded, screenReader, holdBack]);

  const [asked, setAsked] = useState<object | null>(null);
  useLayoutEffect(() => (asked ? holdBack() : undefined), [asked, holdBack]);

  // A tap that is held off is not a new first tap, or tapping on and on would keep the shield up.
  const holds = (e: GestureResponderEvent) => held != null && (!held.near || isNear(held.near, e));
  const touch = (e: GestureResponderEvent) => { if (!holds(e)) touched.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, time: performance.now() }; };
  const near = held?.near;
  const hold = useCallback((forMs?: number) => {
    if (screenReader) return;
    setHeld({ forMs });
    setAsked({});
  }, [screenReader]);
  return (
    // On iPhone a sheet is drawn over everything here, the shield included, so touches in it are taken by the capture instead.
    <View testID="page-touches" style={styles.page} onTouchStartCapture={(e) => { touchLanded(); touch(e); }} onTouchEndCapture={touch} onTouchCancelCapture={touch} onStartShouldSetResponderCapture={holds}>
      <Hold.Provider value={hold}>{children}</Hold.Provider>
      {/* Android leaves out a view that draws nothing, which would let the tap through, unless it is not collapsable. */}
      {held ? <View testID="page-shield" collapsable={false} accessible={false} importantForAccessibility="no"
        style={[StyleSheet.absoluteFill, near && { left: near.x - NEAR, right: undefined, width: 2 * NEAR }, near && !anyHeight() && { top: near.y - NEAR, bottom: undefined, height: 2 * NEAR }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({ page: { flex: 1 } });
