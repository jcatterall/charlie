import { checkThemeContrast, createTheme, swatches, type SwatchName, type Theme } from '@jcatterall/charlie';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

import { A } from '../A';
import { Meta } from '../docs/Meta';
import { LineIcon, type LineIconName } from '../icons';
import { useSite } from '../scheme';
import { SHAPES, ShapeSvg } from '../shapes';
import { SWATCH_NAMES } from '../swatchCss';
import { codeFor, plain } from './code';
import { Phone, type ScreenName } from './Preview';
import { CORNERS, LABEL_LENGTH, MAX_AREAS, added, change, dealt, keysFor, nameOf, toHash, useMade, type Corners, type Made, type MadeArea } from './state';

import './make.css';

function themeFrom({ areas, corners }: Made, keys: string[]): Theme {
  return createTheme({
    name: 'My app',
    areas: Object.fromEntries(areas.map((a, i) => [keys[i], { shape: a.shape, label: nameOf(a), ...swatches[a.swatch] }])),
    radius: CORNERS[corners] ?? undefined,
  }) as Theme;
}

const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);

/** Areas that wear the same shape. The contrast check does not look for this, but charlie's rules do. */
function sharing(areas: MadeArea[]): string | undefined {
  const twins = SHAPES.map((s) => areas.filter((a) => a.shape === s)).find((same) => same.length > 1);
  return twins && `${list(twins.map(nameOf))} share a shape. Give each its own, so nobody has to tell them apart by colour.`;
}

function CopyButton({ text, label, icon, main }: { text: () => string; label: string; icon: LineIconName; main?: boolean }) {
  const [said, setSaid] = useState<'' | 'Copied' | 'Could not copy'>('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text());
      setSaid('Copied');
    } catch {
      setSaid('Could not copy');
    }
    timer.current = setTimeout(() => setSaid(''), 2200);
  };
  return (
    <>
      <button type="button" className={`pill make-copy${main ? ' main' : ''}`} onClick={copy}>
        <LineIcon name={said === 'Copied' ? 'check' : icon} />
        {said || label}
      </button>
      <span className="sr" role="status">{said && `${label}: ${said}`}</span>
    </>
  );
}

const SCREENS: readonly (readonly [ScreenName, string])[] = [['home', 'Home'], ['form', 'Form'], ['empty', 'Empty']];
const LOOKS: readonly (readonly [Corners, string])[] = [['tight', 'Tight'], ['soft', 'Soft'], ['round', 'Round']];

export function Make() {
  const made = useMade();
  const { areas, corners, deal } = made;
  const [picked, setAt] = useState(0);
  const at = Math.min(picked, areas.length - 1);
  const area = areas[at];
  const [before, setBefore] = useState<Made | null>(null);
  const [screen, setScreen] = useState<ScreenName>('home');
  const [saved, setSaved] = useState<number | null>(null);
  const [whole, setWhole] = useState(false);
  const { scheme } = useSite();
  const [shown, setShown] = useState<'light' | 'dark' | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState<{ area: MadeArea; at: number } | null>(null);

  const keys = useMemo(() => keysFor(areas), [areas]);
  const theme = useMemo(() => themeFrom(made, keys), [made, keys]);
  const failures = useMemo(() => checkThemeContrast(theme), [theme]);
  const code = useMemo(() => codeFor(made), [made]);
  const note = sharing(areas);

  const edit = (part: Partial<MadeArea>) => change({ ...made, areas: areas.map((a, i) => (i === at ? { ...a, ...part } : a)) });
  const shuffle = () => { setGone(null); setBefore(made); change(dealt(made)); };
  const add = () => {
    change(added(made));
    setGone(null);
    setAt(areas.length);
    // The new area's field is drawn by then.
    requestAnimationFrame(() => field.current?.select());
  };
  const remove = () => {
    change({ ...made, areas: areas.filter((a) => a !== area) });
    setAt(Math.max(0, at - 1));
    setGone({ area, at });
    requestAnimationFrame(() => cards.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus());
  };

  const putBack = () => {
    if (!gone) return;
    change({ ...made, areas: areas.toSpliced(gone.at, 0, gone.area) });
    setAt(gone.at);
    setGone(null);
    requestAnimationFrame(() => cards.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus());
  };

  const phone = {
    theme, areas, keys, at, screen, saved,
    onOpen: (i: number) => { setAt(i); setScreen('form'); },
    onScreen: setScreen,
    onSave: () => { setSaved(area.id); setScreen('home'); },
    onUndo: () => setSaved(null),
  };
  const showing = shown ?? scheme;

  return (
    <>
      <Meta title="Make a theme - Charlie" description="Name what your app keeps track of, give each a colour and a shape, and copy the theme." path="/make" />
      <div className="wrap make">
        <div className="make-top">
          <h1>What does your app keep track of?</h1>
          <div className="make-deal">
            <button type="button" className="pill main big" onClick={shuffle}>
              <LineIcon name="shuffle" />
              Shuffle
            </button>
            {before ? <button type="button" className="pill big" onClick={() => { change({ ...before, deal: deal + 1 }); setBefore(null); setGone(null); }}>Undo</button> : null}
          </div>
        </div>

        <section className={`make-stage tint-${area.swatch}`} aria-label="Preview" data-whole={whole || undefined} data-shown={shown ?? undefined}>
          <span key={`${deal}-${area.shape}`} className="make-backdrop"><ShapeSvg shape={area.shape} /></span>
          <div className="make-phones" data-hop={deal ? (deal % 2 ? 'odd' : 'even') : undefined}>
            <Phone {...phone} scheme="light" />
            <Phone {...phone} scheme="dark" />
          </div>
          <div className="make-stage-bar">
            <div className="make-seg" role="group" aria-label="Screen">
              {SCREENS.map(([value, label]) => <button key={value} type="button" aria-pressed={screen === value} onClick={() => setScreen(value)}>{label}</button>)}
            </div>
            <button type="button" className="round make-small" aria-label="Preview in dark" aria-pressed={showing === 'dark'} onClick={() => setShown(showing === 'dark' ? 'light' : 'dark')}>
              <LineIcon name={showing === 'dark' ? 'moon' : 'sun'} />
            </button>
            <button type="button" className="round make-small make-grow" aria-label="Whole phone" aria-expanded={whole} onClick={() => setWhole(!whole)}>
              <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9.5l6 6 6-6" /></svg>
            </button>
          </div>
        </section>

        <div className="make-controls">
          <div className="make-areas" data-four={areas.length === 3 || undefined} ref={cards} role="group" aria-label="Areas">
            {areas.map((a, i) => (
              <button key={a.id} type="button" className={`block tint-${a.swatch}`} aria-pressed={i === at} onClick={() => setAt(i)} style={{ '--i': i, '--longest': Math.max(...nameOf(a).split(/\s+/).map((w) => w.length)) } as CSSProperties}>
                <span className="make-name">{nameOf(a)}</span>
                <span key={`${deal}-${a.shape}`} className="make-hop"><ShapeSvg shape={a.shape} /></span>
              </button>
            ))}
            {areas.length < MAX_AREAS ? (
              <button type="button" className="make-add" onClick={add}>
                <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" aria-hidden><path d="M12 5v14M5 12h14" /></svg>
                Add
              </button>
            ) : null}
          </div>

          <div role="status">
            {gone && areas.length < MAX_AREAS ? <p className="make-gone">{nameOf(gone.area)} removed <button type="button" onClick={putBack}>Undo</button></p> : null}
          </div>

          <section className={`make-editor tint-${area.swatch}`} aria-label={`Edit ${nameOf(area)}`}>
            <div className="make-naming">
              <label className="sr" htmlFor="make-name">Name</label>
              <input id="make-name" ref={field} value={area.label} maxLength={LABEL_LENGTH} placeholder="Name it" autoComplete="off" spellCheck={false} aria-describedby="make-key" onChange={(e) => edit({ label: e.target.value })} />
              {areas.length > 1 ? <button type="button" className="round" aria-label={`Remove ${nameOf(area)}`} onClick={remove}><LineIcon name="close" /></button> : null}
            </div>
            <code id="make-key">{`area="${keys[at]}"`}</code>

            <div className="make-swatches" role="group" aria-label="Colour">
              {SWATCH_NAMES.map((name: SwatchName) => {
                const wearer = areas.find((a, i) => i !== at && a.swatch === name);
                const on = area.swatch === name;
                return (
                  <button key={name} type="button" className={`tint-${name}`} aria-label={wearer ? `${name}, worn by ${nameOf(wearer)}` : name} title={name} aria-pressed={on} onClick={() => edit({ swatch: name })}>
                    {on ? <ShapeSvg shape={area.shape} /> : wearer ? <ShapeSvg shape={wearer.shape} className="make-worn" /> : null}
                  </button>
                );
              })}
            </div>

            <div className="make-shapes" role="group" aria-label="Shape">
              {SHAPES.map((shape) => (
                <button key={shape} type="button" aria-label={shape} title={shape} aria-pressed={area.shape === shape} onClick={() => edit({ shape })}><ShapeSvg shape={shape} /></button>
              ))}
            </div>
          </section>

          <div className="make-corners" role="group" aria-labelledby="make-corners">
            <h2 id="make-corners">Corners</h2>
            {LOOKS.map(([value, label]) => (
              <button key={value} type="button" className={`make-${value}`} aria-pressed={corners === value} onClick={() => change({ ...made, corners: value })}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      <section className="wrap make-take" aria-labelledby="make-take">
        <div className="make-take-words">
          <h2 id="make-take">Now it is code.</h2>
          <div className="make-take-buttons">
            <CopyButton main text={() => plain(code)} label="Copy code" icon="copy" />
            <CopyButton text={() => `${location.origin}${location.pathname}${toHash(made)}`} label="Copy link" icon="link" />
          </div>
          <div className="make-check" data-ok={!failures.length || undefined}>
            <h3><LineIcon name={failures.length ? 'close' : 'check'} />Contrast</h3>
            {failures.length ? <ul>{failures.map((f) => <li key={f}>{f}</li>)}</ul> : <p>Every pair passes in light and dark, by charlie’s own <code>checkThemeContrast</code>.</p>}
            {note ? <p>{note}</p> : null}
          </div>
          <A className="make-next" to="/getting-started#keep-the-theme-in-its-own-file">Next, wrap your app in it <LineIcon name="arrow" /></A>
        </div>
        <figure className="make-code">
          <figcaption>src/theme.ts</figcaption>
          <pre tabIndex={0} role="region" aria-label="Your theme as code"><code>{code.map((line, i) => (
            <span key={i} className="make-line">{line.map((p, j) => (typeof p === 'string' ? p : <mark key={j} className={`tint-${p.tint}`}>{p.text}</mark>))}{'\n'}</span>
          ))}</code></pre>
        </figure>
      </section>
    </>
  );
}
