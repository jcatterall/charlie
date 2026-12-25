import { createContext, useContext, useEffect, useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Keyboard, Platform, TextInput, View } from 'react-native';

const InFront = createContext(true);

/**
 * Tells the panels on a page whether it is the page in front, so a question never stays up over another page, or unseen over its
 * own. Put it round every page with the router's own answer. One inside another is in front only while both are, such as a tab
 * in a stack.
 *
 *   <PageInFront value={useIsFocused()}>{children}</PageInFront>
 */
export function PageInFront({ value, children }: { value: boolean; children: ReactNode }) {
  const outer = useContext(InFront);
  return <InFront.Provider value={outer && value}>{children}</InFront.Provider>;
}

/**
 * Round every `Modal` of your own. React Native keeps a clear view as big as the screen in the page for each one. An iPhone that will not
 * show the window, or takes it away to show another, leaves that view there taking every tap. This has no size and cuts off what is
 * outside it, so nothing on the page is blocked. `ChoiceSheet` and `ActionSheet` have it already.
 */
export function PanelHost({ children }: { children: ReactNode }) {
  return <View testID="panel-host" collapsable={false} style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>{children}</View>;
}

let panels = 0;
const listeners = new Set<() => void>();
const count = (by: number) => {
  panels += by;
  listeners.forEach((hear) => hear());
};
const subscribe = (hear: () => void) => {
  listeners.add(hear);
  return () => { listeners.delete(hear); };
};

/**
 * True while a `ChoiceSheet`, an `ActionSheet`, a question or a window that uses `useGivesWay` is up on any page. An iPhone shows one at a
 * time and drops a second without a word, so anything the app shows by itself, such as a celebration, waits until this is false.
 */
export const usePanelOpen = (): boolean => useSyncExternalStore(subscribe, () => panels > 0, () => false);

/** Android's keyboard has slid away by then. */
const KEYBOARD_LEAVES_MS = 350;
/** An iPhone's field has let go of its keyboard by then. */
const FIELD_LETS_GO_MS = 50;

/**
 * For a page the app opens by itself, such as from a notification or a link, over a sheet that may be being typed in. It closes Android's
 * keyboard and is done once that has gone. Opened sooner, Android stops telling the sheet where the keyboard is, and it stays raised.
 * Null when there is nothing to wait for, as on an iPhone, so the page can be opened at once.
 *
 *   const leaving = keyboardLeaves();
 *   if (leaving) void leaving.then(open); else open();
 */
export function keyboardLeaves(): Promise<void> | null {
  if (Platform.OS !== 'android' || !(Keyboard.isVisible() || TextInput.State.currentlyFocusedInput())) return null;
  Keyboard.dismiss();
  return new Promise((done) => { setTimeout(done, KEYBOARD_LEAVES_MS); });
}

/**
 * True while a window has to wait for the keyboard to close. Once the window is up, Android stops telling the page under it where
 * the keyboard is, so a sheet beneath stayed raised with the page showing under it. An iPhone needs only a moment: a field still being typed
 * in as the window comes up gets its keyboard back when the window goes.
 */
function useKeyboardLeaving(open: boolean): boolean {
  const [was, setWas] = useState(false);
  const [leaving, setLeaving] = useState(false);
  if (was !== open) {
    setWas(open);
    setLeaving(open && Keyboard.isVisible());
  }
  useEffect(() => {
    if (!leaving) return;
    Keyboard.dismiss();
    const timer = setTimeout(() => setLeaving(false), Platform.OS === 'android' ? KEYBOARD_LEAVES_MS : FIELD_LETS_GO_MS);
    return () => clearTimeout(timer);
  }, [leaving]);
  return leaving;
}

/**
 * For anything of your own drawn in a `Modal`: true once it must come down, because its page is no longer in front, and calls
 * `close` so it is left as Cancel would leave it. It stays up while the app is away, such as for a call or a look at the notifications.
 *
 * An iPhone takes a `Modal` down by itself to open a page over it, and never says so. React Native goes on believing it is up, and
 * the page beneath takes no taps. So it comes down first, at once, and does not come back by itself.
 *
 * It is also true for a moment as one opens while the keyboard is up, until the keyboard has closed.
 *
 *   const away = useGivesWay(open, close);
 *   <PanelHost><Modal visible={open && !away} onRequestClose={close}>
 */
export function useGivesWay(open: boolean, close: () => void): boolean {
  const inFront = useContext(InFront);
  const [away, setAway] = useState(false);
  if (open ? !inFront && !away : away) setAway(open);
  // Not only as `away` turns true: one opened again in the same breath is closed too, rather than left open and unseen.
  useEffect(() => { if (open && away) close(); });
  const leaving = useKeyboardLeaving(open);
  const up = open && inFront && !away && !leaving;
  useLayoutEffect(() => {
    if (!up) return;
    count(1);
    return () => count(-1);
  }, [up]);
  return away || leaving;
}
