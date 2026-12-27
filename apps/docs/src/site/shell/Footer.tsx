import { useRef } from 'react';

import { A } from '../A';
import { SHAPES, ShapeSvg } from '../shapes';

const LINKS: readonly (readonly [string, readonly (readonly [string, string])[]])[] = [
  ['Begin', [['Getting started', '/getting-started'], ['Design language', '/design-language'], ['Make a theme', '/make']]],
  ['Look up', [['Components', '/components'], ['Tokens', '/tokens'], ['Accessibility', '/accessibility']]],
  ['Elsewhere', [['GitHub', 'https://github.com/jcatterall/charlie'], ['npm', 'https://www.npmjs.com/package/@jcatterall/charlie'], ['For AI agents', '/ai-agents']]],
];

/** C major, one note for each shape. */
const NOTES = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'high C'];

/** The eight shapes, standing on the end of the page. Press one and it hops and plays its note, softly. */
function Octave() {
  const audio = useRef<AudioContext | null>(null);
  const play = (hz: number) => {
    try {
      const ctx = (audio.current ??= new AudioContext());
      void ctx.resume();
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      gain.connect(ctx.destination);
      for (const [times, type] of [[1, 'sine'], [2, 'triangle']] as const) {
        const tone = ctx.createOscillator();
        tone.type = type;
        tone.frequency.value = hz * times;
        const level = ctx.createGain();
        level.gain.value = times === 1 ? 1 : 0.18;
        tone.connect(level).connect(gain);
        tone.start(now);
        tone.stop(now + 1);
      }
    } catch { /* No sound here: the shape still hops. */ }
  };
  return (
    <div className="octave" role="group" aria-label="Eight shapes, eight notes">
      {SHAPES.map((shape, i) => <button key={shape} type="button" aria-label={`Play ${NAMES[i]}, the ${shape}`} onClick={() => play(NOTES[i])}><ShapeSvg shape={shape} /></button>)}
    </div>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <p className="say">Go and make something soft.</p>
        {LINKS.map(([title, links]) => (
          <div key={title}>
            <h2>{title}</h2>
            <ul>{links.map(([label, to]) => <li key={to}><A to={to}>{label}</A></li>)}</ul>
          </div>
        ))}
      </div>
      <Octave />
    </footer>
  );
}
