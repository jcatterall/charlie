import { usePathname } from 'expo-router';

import { A } from '../A';
import { LineIcon } from '../icons';
import { bySlug } from '../nav';
import { openSearch } from '../search/open';
import { centreOf, setChoice, setTint, useSite, type Choice } from '../scheme';
import { SHAPES, ShapeSvg } from '../shapes';
import { SWATCH_NAMES } from '../swatchCss';

const LINKS = [['Guides', '/getting-started'], ['Components', '/components'], ['Make a theme', '/make']] as const;
const CHOICES: readonly (readonly [Choice, string])[] = [['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']];

function currentLink(path: string): string | undefined {
  if (path === '/make') return '/make';
  if (path.startsWith('/components')) return '/components';
  return bySlug.has(path.slice(1)) ? '/getting-started' : undefined;
}

/** Every swatch as a small block to press, and the light, dark or automatic choice. */
function Dips() {
  const { choice, tint } = useSite();
  return (
    <div id="dips" popover="auto" className="dips">
      <h2>Pick a colour</h2>
      <div className="dips-grid">
        {SWATCH_NAMES.map((name, i) => (
          <button key={name} type="button" className={`tint-${name}`} aria-label={name} title={name} aria-pressed={tint === name} onClick={(e) => setTint(name, centreOf(e.currentTarget))}>
            <ShapeSvg shape={SHAPES[i % SHAPES.length]} />
          </button>
        ))}
      </div>
      <div className="seg" role="group" aria-label="Light or dark">
        {CHOICES.map(([value, label]) => <button key={value} type="button" aria-pressed={choice === value} onClick={(e) => setChoice(value, centreOf(e.currentTarget))}>{label}</button>)}
      </div>
    </div>
  );
}

export function Header() {
  const here = currentLink(usePathname());
  const { scheme } = useSite();
  return (
    <header className="top">
      <div className="wrap">
        <A to="/" className="brand" aria-label="Charlie, home">
          <span className="badge"><ShapeSvg shape="leaf" /></span>
          charlie
        </A>
        <nav aria-label="Site">
          {LINKS.map(([label, to]) => <A key={to} to={to} aria-current={here === to ? 'page' : undefined}>{label}</A>)}
        </nav>
        <button type="button" className="find" aria-label="Search" aria-keyshortcuts="Meta+K Control+K" onClick={openSearch}>
          <LineIcon name="search" />
          <span>Search</span>
          <kbd aria-hidden><span className="cmd">⌘K</span><span className="ctl">Ctrl K</span></kbd>
        </button>
        <button type="button" className="round scheme" aria-label="Dark mode" aria-pressed={scheme === 'dark'} onClick={(e) => setChoice(scheme === 'dark' ? 'light' : 'dark', centreOf(e.currentTarget))}>
          <LineIcon name="sun" className="sun" />
          <LineIcon name="moon" className="moon" />
        </button>
        <button type="button" className="round dip" aria-label="Pick a colour" popoverTarget="dips"><ShapeSvg shape="scallop" /></button>
        <A to="/menu" className="round menu-button" aria-label="All pages"><LineIcon name="menu" /></A>
      </div>
      <Dips />
    </header>
  );
}
