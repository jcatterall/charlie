import { usePathname } from 'expo-router';
import { useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';

import { A } from '../A';
import { jumpTo } from '../docs/jump';
import { components } from '../gallery/components';
import { LineIcon } from '../icons';
import { bySlug } from '../nav';
import { ShapeSvg } from '../shapes';
import { componentHit, find, nearly, ownHit, pageHit, type Hit, type HitGroup } from './find';
import { SEARCH_EVENT } from './open';
import './search.css';

const CARDS = ['Button', 'TextField', 'GroupRow', 'Block', 'useToast', 'Screen', 'BarChart', 'WeekStrip', 'EmptyState'];
const PLACES = [['getting-started', 'Your first screen, in three steps'], ['theming', 'Your colours, shapes and type'], ['screen-patterns', 'Whole screens to copy']] as const;

type Shown = HitGroup & { cards?: boolean };

const start = (): Shown[] => [
  { title: 'Start here', hits: [...PLACES.flatMap(([slug, line]) => { const p = bySlug.get(slug); return p ? [{ ...pageHit(p), line }] : []; }), ownHit('components'), ownHit('make')] },
  { title: 'A few components', cards: true, hits: components.filter((c) => CARDS.includes(c.name)).map((c) => componentHit(c)) },
];

/** The letters that matched, marked. */
function Marked({ text, query }: { text: string; query: string }): ReactNode {
  const words = query.split(/\s+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!words.length) return text;
  // Split on a capturing group: every second piece is a match.
  return text.split(new RegExp(`(${words.join('|')})`, 'gi')).map((piece, i) => (i % 2 ? <mark key={i}>{piece}</mark> : piece));
}

const typing = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/** The option next to `from` in a direction, by where it is on screen, so arrows work the same in rows and in cards. */
function beside(list: HTMLElement, from: Element | null, key: string): string | undefined {
  const all = [...list.querySelectorAll('[role=option]')];
  if (!from) return (key === 'ArrowUp' ? all.at(-1) : all[0])?.id;
  const i = all.indexOf(from);
  if (key === 'ArrowLeft' || key === 'ArrowRight') return all[i + (key === 'ArrowLeft' ? -1 : 1)]?.id;
  const at = from.getBoundingClientRect();
  const down = key === 'ArrowDown';
  const ahead = all.map((el) => ({ el, r: el.getBoundingClientRect() })).filter(({ r }) => (down ? r.top >= at.bottom - 2 : r.bottom <= at.top + 2));
  ahead.sort((a, b) => (down ? a.r.top - b.r.top : b.r.bottom - a.r.bottom) || Math.abs(a.r.left - at.left) - Math.abs(b.r.left - at.left));
  return (ahead[0]?.el ?? (down ? all[0] : all.at(-1)))?.id;
}

export function Search() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [mac, setMac] = useState(true);
  const [typed, setTyped] = useState('');
  const [picked, setPicked] = useState<string>();
  const query = useDeferredValue(typed.trim());

  useEffect(() => {
    const show = () => {
      if (!dialog.current || dialog.current.open) return;
      setMac(/mac|iphone|ipad/i.test(navigator.platform));
      setOpen(true);
      dialog.current.showModal();
      // In the same tick as the press, or a phone does not bring up its keyboard.
      input.current?.focus();
      input.current?.select();
    };
    const pressed = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close(); else show();
      } else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !typing(e.target)) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener(SEARCH_EVENT, show);
    window.addEventListener('keydown', pressed);
    return () => { window.removeEventListener(SEARCH_EVENT, show); window.removeEventListener('keydown', pressed); };
  }, []);

  const shown: Shown[] = useMemo(() => (!open ? [] : query ? find(query) : start()), [open, query]);
  const hits = shown.flatMap((g) => g.hits);
  const close = useMemo(() => (open && query && !hits.length ? nearly(query) : []), [open, query, hits.length]);
  // While typing, the best answer is ready for Enter.
  const active = picked && [...hits, ...close].some((h) => h.key === picked) ? picked : query ? (hits[0] ?? close[0])?.key : undefined;

  const pick = (id: string | undefined) => {
    if (!id) return;
    setPicked(id.slice('find-'.length));
    document.getElementById(id)?.scrollIntoView({ block: 'nearest' });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing || !list.current) return;
    const now = active ? document.getElementById(`find-${active}`) : null;
    const sideways = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || (sideways && !typed && now)) {
      e.preventDefault();
      pick(beside(list.current, now, e.key));
    } else if ((e.key === 'Home' || e.key === 'End') && !e.shiftKey) {
      e.preventDefault();
      const all = list.current.querySelectorAll('[role=option]');
      pick(all[e.key === 'Home' ? 0 : all.length - 1]?.id);
    } else if (e.key === 'Enter' && now) {
      e.preventDefault();
      if (e.metaKey || e.ctrlKey) window.open((now as HTMLAnchorElement).href, '_blank', 'noopener');
      else now.click();
    }
  };

  const go = (hit: Hit) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    dialog.current?.close();
    if (path !== `/${hit.slug}`) return;
    // Already on this page: only move down it.
    e.preventDefault();
    if (hit.anchor) jumpTo(hit.anchor);
    else window.scrollTo(0, 0);
  };

  const option = (hit: Hit, card?: boolean) => (
    <A key={hit.key} to={hit.to} id={`find-${hit.key}`} role="option" tabIndex={-1} aria-selected={active === hit.key} className={`tint-${hit.look.tint} ${card ? 'search-card' : 'search-row'}`}
      onClick={go(hit)} onMouseMove={() => { if (picked !== hit.key) setPicked(hit.key); }}>
      <span className="search-shape"><ShapeSvg shape={hit.look.shape} /></span>
      <span className="search-words">
        <strong>{hit.on ? <span className="search-on">{hit.on} › </span> : null}<Marked text={hit.title} query={query} /></strong>
        {card ? null : <span><Marked text={hit.line} query={query} /></span>}
      </span>
      {card ? null : <LineIcon name="arrow" className="search-go" />}
    </A>
  );

  const count = hits.length;
  return (
    <dialog ref={dialog} className="search" aria-label="Search the docs" onClose={() => { setOpen(false); setPicked(undefined); }}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="search-box" onKeyDown={onKeyDown}>
        <div className="search-top">
          <LineIcon name="search" size={26} />
          <input ref={input} type="text" inputMode="search" enterKeyHint="go" role="combobox" aria-label="Search" aria-expanded={open && count + close.length > 0} aria-controls="find-list" aria-autocomplete="list"
            aria-activedescendant={active ? `find-${active}` : undefined} placeholder="What do you need?" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            value={typed} onChange={(e) => { setTyped(e.target.value); setPicked(undefined); list.current?.scrollTo(0, 0); }} />
          <button type="button" className="round" aria-label="Close search" onClick={() => dialog.current?.close()}><LineIcon name="close" /></button>
        </div>
        <p className="sr" role="status">{open && query ? (count ? `${count} ${count === 1 ? 'result' : 'results'}` : `Nothing found for ${query}`) : ''}</p>
        <div className="search-list" ref={list}>
          <div id="find-list" role="listbox" aria-label={query ? 'Results' : 'Suggestions'}>
            {shown.map((g) => (
              <div key={g.title} role="group" aria-label={g.title}>
                <p className="search-title" aria-hidden>{g.title}</p>
                <div role="presentation" className={g.cards ? 'search-cards' : undefined}>{g.hits.map((h) => option(h, g.cards))}</div>
              </div>
            ))}
            {close.length ? <div role="group" aria-label="Did you mean"><p className="search-title" aria-hidden>Did you mean</p>{close.map((h) => option(h))}</div> : null}
          </div>
          {open && query && !count && !close.length ? (
            <div className="search-none">
              <ShapeSvg shape="pebble" />
              <h2>Nothing growing here.</h2>
              <p>Nothing here matches “{query}”.</p>
              <div>
                <A to="/components" className="pill main" onClick={() => dialog.current?.close()}>Look through the pictures</A>
                <A to="/roadmap" className="pill" onClick={() => dialog.current?.close()}>See what is planned</A>
              </div>
            </div>
          ) : null}
        </div>
        <p className="search-keys" aria-hidden>
          <span><kbd>↑</kbd><kbd>↓</kbd>move</span><span><kbd>↵</kbd>open</span><span><kbd>{mac ? '⌘' : 'Ctrl'}</kbd><kbd>↵</kbd>new tab</span><span className="last"><kbd>{mac ? '⌘K' : 'Ctrl K'}</kbd>any time</span>
        </p>
      </div>
    </dialog>
  );
}
