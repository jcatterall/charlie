import { useEffect, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Keyboard, TextInput, useWindowDimensions, View, type HostInstance, type ScrollView } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space, useColors } from '../theme';

/**
 * Longer than the keyboard takes to slide away. A sheet that grows before then, by what was typed, is held by Android to the room
 * it had beside the keyboard, and its foot is left off the screen.
 */
const KEYBOARD_GONE_MS = 400;
/** Android can only scroll to what it has already drawn, which is a moment after React has laid it out. */
const DRAWN_MS = 50;
/** How far short of where it was last put a sheet still counts as left there. */
const LEFT_THERE = 8;

/**
 * Around an Android sheet, so its main button can always be reached: the sheet is never taller than the screen, and one too tall to
 * clear the keyboard keeps its size and gives up the part behind it, so what is left scrolls. A sheet that fits is laid out as if
 * this were not here. Android draws a sheet at its content's full height, and lifts it for the keyboard only until it reaches the
 * top of the screen. iPhone fits a sheet's scroll view to the screen itself, and only when it is the sheet's outermost view.
 */
export function SheetRoom({ children }: { children: ReactNode }) {
  const color = useColors();
  const insets = useSafeAreaInsets();
  const room = useWindowDimensions().height - insets.top;
  const height = useRef(0);
  // The keyboard's height above the navigation bar and the sheet's own, both as the keyboard opened: the sheet is lifted then, and
  // not again if the keyboard changes size, which `Screen` makes room for itself. `closing` is while it slides away.
  const [open, setOpen] = useState<{ keyboard: number; sheet: number; closing?: boolean } | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const shown = Keyboard.addListener('keyboardDidShow', (e) => {
      clearTimeout(timer);
      const keyboard = e.endCoordinates.height;
      setOpen((was) => (was && !was.closing ? was : { keyboard, sheet: height.current }));
    });
    const hidden = Keyboard.addListener('keyboardDidHide', () => {
      setOpen((was) => was && { ...was, closing: true });
      clearTimeout(timer);
      timer = setTimeout(() => setOpen(null), KEYBOARD_GONE_MS);
    });
    return () => {
      clearTimeout(timer);
      shown.remove();
      hidden.remove();
    };
  }, []);
  const lifted = open ? Math.max(0, Math.min(room - open.sheet - insets.bottom, open.keyboard)) : 0;
  // A sheet ends in a gap this size, so with no more than that behind the keyboard its main button is in sight already.
  const covered = open && !open.closing && open.keyboard - lifted > space.lg ? open.keyboard - lifted : 0;
  return (
    <View testID="sheet-room" onLayout={(e) => { height.current = e.nativeEvent.layout.height; }}
      style={{ maxHeight: open ? Math.max(open.sheet, room - open.keyboard) : room, paddingBottom: covered, backgroundColor: color.bg }}>
      {children}
    </View>
  );
}

/**
 * Last inside an Android sheet's scrolling content. While the keyboard is open it keeps the main button in sight under the field being
 * typed in, as far as both fit, and as the field grows. A person who has scrolled away from the foot is left where they are.
 */
export function SheetFoot({ scroll }: { scroll: RefObject<ComponentRef<typeof ScrollView> | null> }) {
  const still = useReducedMotion();
  // Where the sheet was last put, while the keyboard is open.
  const last = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const soon = (put: () => void) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(put, DRAWN_MS);
  };
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => soon(() => { last.current = showFoot(scroll.current, !still); }));
    const hidden = Keyboard.addListener('keyboardDidHide', () => {
      clearTimeout(timer.current);
      last.current = null;
    });
    return () => {
      clearTimeout(timer.current);
      shown.remove();
      hidden.remove();
    };
  }, [scroll, still]);
  const grew = () => {
    if (last.current != null) soon(() => { if (last.current != null) last.current = showFoot(scroll.current, !still, last.current); });
  };
  return <View testID="sheet-foot" collapsable={false} pointerEvents="none" onLayout={grew} style={{ position: 'absolute', bottom: 0, height: 0, width: 0 }} />;
}

/**
 * Scrolls `sheet` to its foot, or as near as leaves the focused field in sight. A field too tall to fit is shown by its last lines.
 * Returns how far down that is, to pass as `last` when the content has since grown: the sheet then moves on with it, at once and
 * only down, unless the person has scrolled up meanwhile.
 */
export function showFoot(sheet: ComponentRef<typeof ScrollView> | null, animated: boolean, last: number | null = null): number | null {
  const page = sheet as unknown as (HostInstance & { scrollTo: (to: { y: number; animated: boolean }) => void }) | null;
  const field = TextInput.State.currentlyFocusedInput() as HostInstance | null;
  if (!page || !field || !page.contains(field)) return null;
  const from = page.scrollTop;
  if (last != null && from < last - LEFT_THERE) return last;
  const foot = Math.max(0, page.scrollHeight - page.clientHeight);
  const box = field.getBoundingClientRect();
  const fits = box.height + 2 * space.lg <= page.clientHeight;
  const to = fits ? Math.max(0, Math.min(foot, from + box.top - space.lg - page.getBoundingClientRect().top)) : foot;
  if (last == null ? to !== from : to > from) page.scrollTo({ y: to, animated: animated && last == null });
  return to;
}
