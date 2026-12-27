import { darkNeutrals, defaultTheme, lightNeutrals, mix, swatches, ThemeProvider, type Scheme, type SwatchName } from '@jcatterall/charlie';
import { useId, useState, useSyncExternalStore, type CSSProperties } from 'react';

import { examples } from '../../examples';
import { LineIcon } from '../icons';
import type { Look } from '../nav';
import { useSite } from '../scheme';
import { ShapeSvg } from '../shapes';
import { siteTheme } from '../siteTheme';
import { Code } from './Code';

/** The colours of the stage itself in one scheme, whatever the rest of the site is wearing. */
function stageColours(scheme: Scheme, tint: SwatchName): CSSProperties {
  const n = scheme === 'dark' ? darkNeutrals : lightNeutrals;
  const s = swatches[tint][scheme];
  return {
    colorScheme: scheme,
    ...Object.fromEntries(Object.entries(n).map(([name, value]) => [`--c-${name}`, value])),
    '--block': s.block,
    '--mark': s.mark,
    '--soft': 'soft' in s && typeof s.soft === 'string' ? s.soft : mix(s.block, n.bg, 0.5),
    '--shape': scheme === 'dark' ? mix(s.block, n.bg, 0.4) : mix(s.block, s.mark, 0.22),
  } as CSSProperties;
}

/**
 * Examples with a button inside a pressable block. HTML has no button inside a button, so written into the static page the
 * browser takes them apart and React draws the whole page again. They are left for the browser to draw.
 */
const DRAWN_LATER: ReadonlySet<string> = new Set(['block-actions', 'block-card']);
const never = () => () => {};

/** A live example on its stage, at phone width, with its own light or dark and its source. */
export function Example({ name, index, look }: { name: string; index: number; look: Look }) {
  const site = useSite();
  const [own, setOwn] = useState<Scheme>();
  const [source, setSource] = useState<string>();
  const [open, setOpen] = useState(false);
  const panel = useId();
  const started = useSyncExternalStore(never, () => true, () => false);
  const Live = examples[name];
  if (!Live) return null;
  const scheme = own ?? site.scheme;
  // The sources are only fetched by someone who asks for one.
  const load = () => import('../sources.generated').then((m) => m.sources[name]);
  const toggle = async () => {
    setOpen(!open);
    if (source === undefined) setSource(await load().catch(() => undefined) ?? '// Could not load the code. Close this and try again.');
  };
  return (
    <figure className="docs-example" data-example={name} aria-label="Live example">
      <div className="docs-stage" data-own={own} data-side={index % 2 ? 'left' : 'right'} style={own ? stageColours(own, look.tint) : undefined}>
        <ShapeSvg shape={look.shape} className="docs-stage-shape" />
        <div className="docs-tools">
          <button type="button" className="docs-tool" aria-label="Dark, for this example" aria-pressed={scheme === 'dark'} title="Light or dark" onClick={() => setOwn(scheme === 'dark' ? 'light' : 'dark')}>
            <LineIcon name="sun" className="sun" /><LineIcon name="moon" className="moon" />
          </button>
          <button type="button" className="docs-tool" aria-expanded={open} aria-controls={panel} onPointerEnter={() => void load().catch(() => {})} onClick={toggle}>
            <LineIcon name="code" />Code
          </button>
        </div>
        <div className="docs-phone">
          <ThemeProvider theme={own ? defaultTheme : siteTheme} scheme={scheme}>{started || !DRAWN_LATER.has(name) ? <Live /> : <div style={{ height: 260 }} />}</ThemeProvider>
        </div>
      </div>
      <div id={panel} hidden={!open} className="docs-source">{open && source !== undefined ? <Code text={source} lang="tsx" /> : null}</div>
    </figure>
  );
}
