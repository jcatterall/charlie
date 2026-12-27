import { darkNeutrals, lightNeutrals, mix, swatches, type AreaColours, type Swatch, type SwatchName } from '@jcatterall/charlie';

export const SWATCH_NAMES = Object.keys(swatches) as SwatchName[];
/** The swatch the site wears until someone picks another. */
export const DEFAULT_TINT: SwatchName = 'lilac';

const schemes = { light: lightNeutrals, dark: darkNeutrals } as const;

function vars(scheme: 'light' | 'dark'): string {
  const n = schemes[scheme];
  const out = Object.entries(n).map(([name, value]) => `--c-${name}:${value}`);
  for (const name of SWATCH_NAMES) {
    const s: AreaColours = (swatches as Record<string, Swatch>)[name][scheme];
    out.push(
      `--c-${name}:${s.block}`,
      `--c-${name}Mark:${s.mark}`,
      `--c-${name}Soft:${s.soft ?? mix(s.block, n.bg, 0.5)}`,
      // The same two tones `areaLook` works out for a block's corner shape.
      `--c-${name}Shape:${scheme === 'dark' ? mix(s.block, n.bg, 0.4) : mix(s.block, s.mark, 0.22)}`,
    );
  }
  return `color-scheme:${scheme};${out.join(';')}`;
}

const wear = (name: string) => `--block:var(--c-${name});--mark:var(--c-${name}Mark);--soft:var(--c-${name}Soft);--shape:var(--c-${name}Shape)`;

/**
 * Every colour as a CSS variable, for both schemes. Written into the page's head, so the first paint is already right.
 * `.tint-pea` on any element gives it and its children `--block`, `--mark`, `--soft` and `--shape` in that swatch;
 * `data-tint` on <html> does the same for the whole site.
 */
export const swatchCss = [
  `:root{${vars('light')}}`,
  `:root[data-scheme="dark"]{${vars('dark')}}`,
  // With scripts off, the phone's or computer's own setting still decides.
  `@media (prefers-color-scheme:dark){:root:not([data-scheme]){${vars('dark')}}}`,
  `:root{${wear(DEFAULT_TINT)}}`,
  ...SWATCH_NAMES.map((name) => `:root[data-tint="${name}"],.tint-${name}{${wear(name)}}`),
].join('\n');

/**
 * Runs before anything is drawn: puts the saved scheme and tint on <html>. Without it a dark-mode visitor sees a white page
 * until React starts.
 */
export const firstPaintScript = `(function(){var d=document.documentElement,c,t;try{c=localStorage.getItem('charlie-scheme');t=localStorage.getItem('charlie-tint')}catch(e){}
var dark=c==='dark'||(c!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);d.dataset.scheme=dark?'dark':'light';
if(${JSON.stringify(SWATCH_NAMES)}.indexOf(t)>=0)d.dataset.tint=t;
var m=document.querySelector('meta[name=theme-color]');if(m)m.content=dark?'${darkNeutrals.bg}':'${lightNeutrals.bg}';
if(!/Mac|iPhone|iPad/.test(navigator.platform))d.classList.add('ctrl');
d.classList.add('js')})()`;
