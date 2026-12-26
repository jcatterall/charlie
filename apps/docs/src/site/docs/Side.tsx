import { useLayoutEffect, useRef } from 'react';

import { A } from '../A';
import { bySlug, groups, lookOf } from '../nav';
import { ShapeSvg } from '../shapes';

/** Where the list was left, so opening a page from it does not move it. */
let left = 0;

/** Every page, grouped, beside the article. Always in the HTML; CSS leaves it out on narrow screens. */
export function Side({ slug }: { slug: string }) {
  const box = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    el.scrollTop = left;
    const here = el.querySelector<HTMLElement>('[aria-current]');
    if (!here) return;
    const top = here.offsetTop;
    if (top < el.scrollTop + 40 || top + here.offsetHeight > el.scrollTop + el.clientHeight - 40) el.scrollTop = top - el.clientHeight / 3;
  }, [slug]);
  return (
    <nav ref={box} className="docs-side side" aria-label="Docs" onScroll={(e) => { left = e.currentTarget.scrollTop; }}>
      {groups.map((g) => (
        <div key={g.title}>
          <p id={`side-${g.shape}`}>{g.title}</p>
          <ul aria-labelledby={`side-${g.shape}`}>
            {g.slugs.map((s) => {
              const look = lookOf(s);
              return (
                <li key={s}>
                  <A to={`/${s}`} className={`tint-${look.tint}`} aria-current={s === slug ? 'page' : undefined}><ShapeSvg shape={look.shape} />{bySlug.get(s)!.title}</A>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
