import { useEffect, useRef, useState, type CSSProperties } from 'react';

import { A } from '../A';
import { LineIcon } from '../icons';
import { SHAPE_PATHS } from '../shapes';
import { CopyButton } from './Copy';
import { INSTALL } from './code';
import { CENTRES } from './sim';
import { PIECES, type Piece } from './stack';
import { Toy } from './toy';

function place({ shape, on, wide, tall }: Piece): CSSProperties {
  const [cx, cy] = CENTRES[shape].map((v) => v / 48);
  const at = { '--cx': cx, '--cy': cy, '--on': on === 'left' ? 'var(--edge)' : 'calc(100% - var(--end))' } as Record<string, string | number>;
  for (const [k, r] of [['w', wide], ['t', tall]] as const) Object.assign(at, { [`--${k}s`]: r.size, [`--${k}x`]: r.x, [`--${k}y`]: r.y, [`--${k}a`]: `${r.a}deg` });
  return at as CSSProperties;
}

/** The headline, standing among eight shapes to pick up, throw and stack. */
export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const toy = useRef<Toy | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = stage.current!;
    const made = new Toy(el, [...el.querySelectorAll<HTMLElement>('.home-piece')], setPlaying);
    toy.current = made;
    return () => made.stop();
  }, []);

  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-stage" ref={stage}>
        <span className="home-probe" aria-hidden />
        <span className="home-probe" aria-hidden />
        <div className="home-copy">
          <h1 id="home-title">
            <span><span data-solid=".17 .77">Soft blocks</span></span>{' '}
            <span><span data-solid=".17 .77">for phone</span></span>{' '}
            <span><span data-solid=".32 .77">apps.</span></span>
          </h1>
          <p><span data-solid="">A design system for Expo. Every kind of thing gets its own shape and colour.</span></p>
          <div className="home-actions">
            <A to="/getting-started" className="pill main big" data-solid="">Get started</A>
            <CopyButton text={INSTALL} label="Copy install" className="pill big" solid />
          </div>
        </div>
        <div className="home-pile" role="group" aria-label="Shapes to play with">
          {PIECES.map((p, i) => (
            <button key={i} type="button" className={`home-piece ${p.tone} tint-${p.tint}`} style={place(p)} aria-label={`Toss the ${i === 8 ? 'small ' : ''}${p.shape}`}
              onPointerDown={(e) => { if (e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); toy.current?.grab(i, e.pointerId, e.clientX, e.clientY); }}
              onPointerMove={(e) => toy.current?.move(e.pointerId, e.clientX, e.clientY)}
              onPointerUp={(e) => toy.current?.drop(e.pointerId)}
              onPointerCancel={(e) => toy.current?.drop(e.pointerId)}
              onClick={() => toy.current?.press(i)}>
              <svg viewBox="0 0 48 48" aria-hidden focusable="false"><path d={SHAPE_PATHS[p.shape]} /></svg>
            </button>
          ))}
        </div>
        {playing ? <button type="button" className="pill small home-tidy" onClick={() => toy.current?.reset()}><LineIcon name="shuffle" />Tidy up</button> : null}
      </div>
    </section>
  );
}
