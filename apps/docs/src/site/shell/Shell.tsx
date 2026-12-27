import { usePathname } from 'expo-router';
import { useEffect, useRef, type ReactNode } from 'react';

import { Search } from '../search/Search';
import { Footer } from './Footer';
import { Header } from './Header';

/** The element the address names after its #, if it is on the page. */
function named(): HTMLElement | null {
  try {
    return location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  } catch {
    return null; // A mistyped address, such as "#%zz".
  }
}

/** A new page opens at its top, or at the heading its link names. Back and forward go to where the page was left. */
function useScrollToStart() {
  const path = usePathname();
  const back = useRef(false);
  const first = useRef(true);
  const left = useRef(new Map<string, number>());
  useEffect(() => {
    const popped = () => { back.current = true; };
    window.addEventListener('popstate', popped);
    return () => window.removeEventListener('popstate', popped);
  }, []);
  useEffect(() => {
    const places = left.current;
    const note = () => { places.set(path, window.scrollY); };
    window.addEventListener('scroll', note, { passive: true });
    return () => window.removeEventListener('scroll', note);
  }, [path]);
  useEffect(() => {
    const wasFirst = first.current;
    first.current = false;
    const wasBack = back.current;
    back.current = false;
    // Read before anything scrolls: the browser may already have tried, on a page not yet drawn to its full height.
    const place = wasBack ? left.current.get(path) : undefined;
    if (!wasFirst && !wasBack) {
      window.scrollTo(0, 0);
      // A screen reader starts reading the new page, not the link that was left behind.
      document.getElementById('main')?.focus({ preventScroll: true });
    }
    // The first visit to a kind of page fetches its code, so the heading may not be there for a while.
    const started = performance.now();
    let frame = 0;
    const stop = () => cancelAnimationFrame(frame);
    const look = () => {
      if (wasBack) {
        if (place === undefined) return;
        window.scrollTo(0, place);
        if (Math.abs(window.scrollY - place) > 2 && performance.now() - started < 3000) frame = requestAnimationFrame(look);
        return;
      }
      const target = named();
      if (target) target.scrollIntoView();
      else if (performance.now() - started < (location.hash ? 3000 : 300)) frame = requestAnimationFrame(look);
    };
    frame = requestAnimationFrame(look);
    const events = ['wheel', 'touchmove', 'keydown'] as const;
    events.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));
    return () => {
      stop();
      events.forEach((e) => window.removeEventListener(e, stop));
    };
  }, [path]);
}

/** The bar above every page and the shapes below it. */
export function Shell({ children }: { children: ReactNode }) {
  useScrollToStart();
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to the page</a>
      <Header />
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>{children}</main>
      <Footer />
      <Search />
    </div>
  );
}
