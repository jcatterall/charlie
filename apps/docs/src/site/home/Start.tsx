import type { ReactNode } from 'react';

import { A } from '../A';
import { LineIcon } from '../icons';
import { ShapeSvg } from '../shapes';
import { INSTALL, LAYOUT, SCREEN } from './code';
import { CopyButton } from './Copy';

/** Strings and comments in the block's mark colour, the rest in ink: enough to find your way about. */
function ink(code: string): ReactNode[] {
  return code.split(/('[^'\n]*'|"[^"\n]*")/).map((bit, i) => (i % 2 ? <span key={i} className="home-string">{bit}</span> : bit));
}

const STEPS = [
  { title: 'Install', file: 'Terminal', code: INSTALL, tint: 'coral', shape: 'pebble' },
  { title: 'Name your things', file: 'src/app/_layout.tsx', code: LAYOUT, tint: 'pea', shape: 'leaf' },
  { title: 'Build a screen', file: 'src/app/index.tsx', code: SCREEN, tint: 'milk', shape: 'drop' },
] as const;

export function Start() {
  return (
    <section className="wrap home-start" aria-labelledby="home-start-title">
      <header>
        <h2 id="home-start-title" className="home-loud">Three pastes and you’re in.</h2>
        <p>For an Expo app on SDK 58 or later.</p>
      </header>
      <ol>
        {STEPS.map(({ title, file, code, tint, shape }, i) => (
          <li key={file} className={`tint-${tint}`}>
            <span className="home-step" aria-hidden><ShapeSvg shape={shape} /><b>{i + 1}</b></span>
            <h3 className="home-title">{title}</h3>
            <div className="home-code">
              <div><span>{file}</span><CopyButton text={code} name={`Copy: ${title}`} className="pill small" /></div>
              <pre tabIndex={0} role="region" aria-label={`${title}, code`}><code>{i ? ink(code) : code}</code></pre>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const DOORS = [
  { to: '/components', name: 'Components', line: 'Press every one', tint: 'pea', shape: 'leaf' },
  { to: '/make', name: 'Make a theme', line: 'Your colours, your shapes', tint: 'rhubarb', shape: 'scallop' },
  { to: '/getting-started', name: 'Guides', line: 'Start at the start', tint: 'milk', shape: 'drop' },
] as const;

export function Doors() {
  return (
    <nav className="wrap home-doors" aria-label="Where next">
      {DOORS.map((d) => (
        <A key={d.to} to={d.to} className={`block tint-${d.tint}`}>
          <ShapeSvg shape={d.shape} className="home-door-shape" />
          <span className="home-loud">{d.name}</span>
          <span className="home-door-line">{d.line}<LineIcon name="arrow" size={24} /></span>
        </A>
      ))}
    </nav>
  );
}
