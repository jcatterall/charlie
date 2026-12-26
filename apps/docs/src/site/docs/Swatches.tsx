import { contrast, darkNeutrals, lightNeutrals, swatches, type NeutralName, type SwatchName } from '@jcatterall/charlie';
import type { Token, Tokens } from 'marked';
import type { ReactNode } from 'react';

import { LineIcon } from '../icons';
import { SHAPES, ShapeSvg } from '../shapes';
import { SWATCH_NAMES } from '../swatchCss';
import { useCopy } from './useCopy';

type Pair = { light: string; dark: string };

/** The guides' own example area, `water: { ...swatches.milk }`, whose two names no theme has until an app adds them. */
const WATER: Record<string, Pair> = {
  water: { light: swatches.milk.light.block, dark: swatches.milk.dark.block },
  waterMark: { light: swatches.milk.light.mark, dark: swatches.milk.dark.mark },
};

const pairOf = (token: string): Pair | undefined =>
  token in lightNeutrals ? { light: lightNeutrals[token as NeutralName], dark: darkNeutrals[token as NeutralName] } : WATER[token];

/** One scheme's half of a tile. A see-through colour lies on that scheme's page colour, as it does in an app. */
function Half({ colour, scheme }: { colour: string; scheme: 'light' | 'dark' }) {
  const page = (scheme === 'light' ? lightNeutrals : darkNeutrals).bg;
  const solid = colour.length === 7;
  const on = solid ? colour : page;
  const icon = contrast(lightNeutrals.ink, on) > contrast(darkNeutrals.ink, on) ? lightNeutrals.ink : darkNeutrals.ink;
  return (
    <span style={{ background: solid ? colour : `linear-gradient(${colour}, ${colour}), ${page}`, color: icon }}>
      <LineIcon name={scheme === 'light' ? 'sun' : 'moon'} />
    </span>
  );
}

const Got = () => <span className="docs-got"><LineIcon name="check" size={18} /></span>;

function Tone({ name, pair }: { name: string; pair: Pair }) {
  const { state, said, copy } = useCopy();
  return (
    <button type="button" className="docs-tone" data-state={state} title={`Copy ${name}`} onClick={() => copy(name)}>
      <span className="docs-pair" aria-hidden><Half colour={pair.light} scheme="light" /><Half colour={pair.dark} scheme="dark" /></span>
      <span className="docs-tone-name"><span><span className="sr">Copy </span>{name}</span></span>
      <span className="docs-tone-values"><span><span className="sr">light </span>{pair.light}</span><span><span className="sr">dark </span>{pair.dark}</span></span>
      <Got />
      <span className="sr" role="status">{said}</span>
    </button>
  );
}

/** The table of roles in the Markdown, drawn as tiles of the colours it names. The values come from the theme. */
export function Roles({ table, inline }: { table: Tokens.Table; inline: (tokens: Token[]) => ReactNode }) {
  return (
    <div className="docs-roles">
      {table.rows.map(([role, tokens, job]) => (
        <section key={role.text} className="docs-role">
          <h3>{inline(role.tokens)}</h3>
          <p>{inline(job.tokens)}</p>
          <div className="docs-tones">
            {[...tokens.text.matchAll(/`(\w+)`/g)].map(([, name]) => {
              const pair = pairOf(name);
              return pair ? <Tone key={name} name={name} pair={pair} /> : null;
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function Swatch({ name, index }: { name: SwatchName; index: number }) {
  const { state, said, copy } = useCopy();
  const { light, dark } = swatches[name];
  const shape = SHAPES[index % SHAPES.length];
  return (
    <button type="button" data-state={state} title={`Copy swatches.${name}`} onClick={() => copy(`swatches.${name}`)}>
      <span className="docs-swatch" aria-hidden>
        <span style={{ background: light.block, color: light.mark }}><ShapeSvg shape={shape} /></span>
        <span style={{ background: dark.block, color: dark.mark }}><ShapeSvg shape={shape} /></span>
      </span>
      <span className="docs-wall-name"><span className="sr">Copy swatches.</span>{name}</span>
      <Got />
      <span className="sr" role="status">{said}</span>
    </button>
  );
}

/** Every ready-made area colour, light above dark. */
export function Swatches() {
  return (
    <>
      <div className="docs-wall" role="group" aria-label="Swatches">{SWATCH_NAMES.map((name, i) => <Swatch key={name} name={name} index={i} />)}</div>
      <p className="docs-wall-note">Swatches for your areas, light above dark. Press one to copy it.</p>
    </>
  );
}
