import { useContext, useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { Keyboard, View } from 'react-native';

import { space, useStill } from '../theme';
import { placeOn } from './inSight';
import { ScrollRefContext } from './layout';

/** After the message has made the page shorter, or a closed part of the form has opened. */
const DRAWN_MS = 50;
/** The keyboard has slid away by then, and the page has its full height back. */
const KEYBOARD_LEAVES_MS = 350;

/**
 * Round the part of a form that `FormError` may ask for, on a `Screen` that scrolls. Each time `asked` changes to another number above 0,
 * a part that is out of sight closes the keyboard and is scrolled to. One in sight stays where it is, and so does the keyboard.
 *
 *   <Needed asked={missing === 'size' ? tries : 0}><Stepper label="Size" … /></Needed>
 */
export function Needed({ asked, children }: { asked: number; children: ReactNode }) {
  const scroll = useContext(ScrollRefContext);
  const still = useStill();
  const part = useRef<ComponentRef<typeof View>>(null);
  const latest = useRef(still);
  useEffect(() => { latest.current = still; });
  useEffect(() => {
    if (!asked) return;
    let timer = setTimeout(() => {
      const at = placeOn(scroll?.current, part.current);
      if (!at || (at.top >= at.from && at.top + at.height <= at.from + at.page.clientHeight)) return;
      Keyboard.dismiss();
      timer = setTimeout(() => {
        const now = placeOn(scroll?.current, part.current);
        now?.page.scrollTo({ y: Math.max(0, Math.min(now.end, now.top - space.lg)), animated: !latest.current });
      }, KEYBOARD_LEAVES_MS);
    }, DRAWN_MS);
    return () => clearTimeout(timer);
  }, [asked, scroll]);
  return <View ref={part} collapsable={false}>{children}</View>;
}
