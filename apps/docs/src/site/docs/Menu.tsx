import { A } from '../A';
import { bySlug, groups, lookOf } from '../nav';
import { ShapeSvg } from '../shapes';
import { Meta } from './Meta';
import './docs.css';

/** Three columns of about the same height, one under the other on a phone. */
const COLUMNS = [['Start here', 'Foundations'], ['Patterns', 'Build and ship'], ['Components']];

/** Every page on one screen. The header's menu button opens it on a phone. */
export function Menu() {
  return (
    <div className="wrap docs-menu">
      <Meta title="All pages - Charlie" description="Every guide and component page in the Charlie docs." path="/menu" />
      <h1>All pages</h1>
      <div className="docs-menu-top">
        <A to="/components" className={`block tint-${lookOf('components').tint}`}><span>Gallery</span><ShapeSvg shape={lookOf('components').shape} className="corner" /></A>
        <A to="/make" className={`block tint-${lookOf('make').tint}`}><span>Make a theme</span><ShapeSvg shape={lookOf('make').shape} className="corner" /></A>
      </div>
      <div className="docs-menu-groups">
        {COLUMNS.map((titles) => <div key={titles[0]}>{groups.filter((g) => titles.includes(g.title)).map((g) => (
          <section key={g.title} aria-labelledby={`menu-${g.shape}`}>
            <h2 id={`menu-${g.shape}`}>{g.title}</h2>
            <ul>
              {g.slugs.map((s) => {
                const look = lookOf(s);
                return <li key={s}><A to={`/${s}`} className={`tint-${look.tint}`}><span className="docs-badge"><ShapeSvg shape={look.shape} /></span>{bySlug.get(s)!.title}</A></li>;
              })}
            </ul>
          </section>
        ))}</div>)}
      </div>
    </div>
  );
}
