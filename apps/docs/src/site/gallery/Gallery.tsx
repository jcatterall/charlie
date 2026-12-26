import { memo, useDeferredValue, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';

import { A } from '../A';
import { Meta } from '../docs/Meta';
import { LineIcon } from '../icons';
import { openSearch } from '../search/open';
import { ShapeSvg } from '../shapes';
import { components, scoreComponent, type Component } from './components';
import { groups, type Group, type Spot } from './groups';
import { previews } from './previews';
import './gallery.css';

const byName = new Map(components.map((c) => [c.name, c]));
const TRY = ['dropdown', 'modal', 'loading', 'calendar'];

const spans = (w: number, t = w >= 5 ? 6 : 3, p = w >= 4 ? 2 : 1, h = 1) => ({ '--w': w, '--t': t, '--p': p, '--h': h }) as CSSProperties;

const Tile = memo(function Tile({ spot, component }: { spot: Spot; component: Component }) {
  const Preview = previews[spot.name];
  return (
    <>
      <A to={`/${component.slug}#${component.anchor}`} className="gallery-link">
        <strong>{component.name}</strong>
        <span>{component.line}</span>
      </A>
      <div className={`gallery-pic${spot.low ? ' low' : ''}`} inert aria-hidden>
        <div style={{ maxWidth: spot.max, '--zoom': spot.zoom } as CSSProperties}><Preview /></div>
      </div>
    </>
  );
});

type Match = { group: Group; scores: Map<string, number>; best: number };

function matches(group: Group, typed: string): Match {
  const word = typed.toLowerCase();
  // A job's own word, such as "choose", brings all of its components.
  const whole = word.length > 2 && `${group.title} ${group.words}`.toLowerCase().split(' ').some((w) => w.startsWith(word));
  const scores = new Map(group.spots.map((s) => [s.name, scoreComponent(byName.get(s.name)!, typed) || (whole ? 1 : 0)] as const).filter(([, score]) => score > 0));
  return { group, scores, best: Math.max(0, ...scores.values()) };
}

/** With words typed, the groups and tiles that answer them best come first. */
function arrange(query: string): Match[] | null {
  if (!query) return null;
  return groups.map((g) => matches(g, query)).sort((a, b) => b.best - a.best)
    .map((m) => ({ ...m, group: { ...m.group, spots: [...m.group.spots].sort((a, b) => (m.scores.get(b.name) ?? 0) - (m.scores.get(a.name) ?? 0)) } }));
}

export function Gallery() {
  const [typed, setTyped] = useState('');
  const query = useDeferredValue(typed.trim());
  const input = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const shown = useMemo(() => arrange(query), [query]);
  const count = shown ? shown.reduce((n, m) => n + m.scores.size, 0) : components.length;

  const type = (value: string) => {
    setTyped(value);
    // The results start under the bar, however far down the page the typing began.
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: 'start' });
  };
  const jump = (e: MouseEvent, id: string) => {
    e.preventDefault();
    const heading = document.getElementById(id);
    setTyped('');
    requestAnimationFrame(() => {
      heading?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      heading?.focus({ preventScroll: true });
    });
  };

  return (
    <div className="gallery">
      <Meta title="Components - Charlie" path="/components" description={`Find a component by looking. All ${components.length} of charlie's components as pictures, grouped by the job they do.`} />
      <div className="wrap gallery-top">
        <h1>Find it by looking.</h1>
        <p>{components.length} components, by the job they do.</p>
      </div>
      <div ref={top} className="gallery-start" />
      <div className="gallery-bar">
        <div className="wrap">
          <div className="gallery-filter" role="search">
            <LineIcon name="search" />
            <input ref={input} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Filter components" placeholder="Try “dropdown”"
              value={typed} onChange={(e) => type(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setTyped(''); }} />
            {typed ? <button type="button" aria-label="Clear" onClick={() => { setTyped(''); input.current?.focus(); }}><LineIcon name="close" size={18} /></button> : null}
          </div>
          <nav aria-label="Jobs"><div>
            {groups.map((g) => <a key={g.id} href={`#${g.id}`} className={`tint-${g.tint}`} onClick={(e) => jump(e, g.id)}><ShapeSvg shape={g.shape} />{g.title}</a>)}
          </div></nav>
        </div>
      </div>
      <p className="sr" role="status">{query ? `${count} ${count === 1 ? 'component' : 'components'}` : ''}</p>

      <div className={`wrap gallery-groups${shown ? ' filtered' : ''}`}>
        {(shown?.map((m) => m.group) ?? groups).map((g, i) => {
          const keep = shown?.[i].scores;
          return (
            <section key={g.id} className={`gallery-group tint-${g.tint}`} aria-labelledby={g.id} hidden={keep?.size === 0}>
              <header style={spans(g.w, g.t, 2)} hidden={!!shown}>
                <h2 id={g.id} tabIndex={-1}>{g.title}</h2>
                <ShapeSvg shape={g.shape} />
              </header>
              <ul role="list">
                {g.spots.map((s) => (
                  <li key={s.name} className={`gallery-tile ${s.ground ?? ''}${(s.p ?? s.w) < 4 && s.p !== 2 ? ' half' : ''}`} style={spans(s.w, s.t, s.p, s.h)} hidden={keep ? !keep.has(s.name) : false}>
                    <Tile spot={s} component={byName.get(s.name)!} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {shown && !count ? (
        <div className="wrap">
          <div className="gallery-none">
            <ShapeSvg shape="pebble" className="gallery-none-shape" />
            <h2>Nothing here by that name.</h2>
            <p>It may go by another. Try one of these, or search every page.</p>
            <div>
              {TRY.map((t) => <button key={t} type="button" className="pill" onClick={() => { type(t); input.current?.focus(); }}>{t}</button>)}
              <button type="button" className="pill main" onClick={openSearch}><LineIcon name="search" />Search the docs</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
