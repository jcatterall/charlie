import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';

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
 * For anything of your own drawn in a `Modal`: true once it must come down, because its page is no longer in front or, on iPhone, the
 * app has gone away, and calls `close` so it is left as Cancel would leave it.
 *
 * An iPhone takes a `Modal` down by itself to open a page over it, and never says so. React Native goes on believing it is up, and
 * the page beneath takes no taps. So it comes down first, at once, and does not come back by itself.
 *
 *   const away = useGivesWay(open, close);
 *   <Modal visible={open && !away} onRequestClose={close}>
 */
export function useGivesWay(open: boolean, close: () => void): boolean {
  const inFront = useContext(InFront);
  const [away, setAway] = useState(false);
  if (open ? !inFront && !away : away) setAway(open);
  useEffect(() => {
    // Android says the same for the list of open apps, a permission's question or the share sheet, and leaves a `Modal` up. So does a browser for another tab.
    if (!open || Platform.OS !== 'ios') return;
    const look = (state?: string | null) => { if (state === 'background') setAway(true); };
    look(AppState.currentState);
    const listening = AppState.addEventListener('change', look);
    return () => listening.remove();
  }, [open]);
  // Not only as `away` turns true: one opened again in the same breath is closed too, rather than left open and unseen.
  useEffect(() => { if (open && away) close(); });
  return away;
}
