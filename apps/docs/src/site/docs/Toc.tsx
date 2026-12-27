import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { ShapeName } from '@jcatterall/charlie';

import { ShapeSvg } from '../shapes';
import { onTarget } from './jump';
import { Jump } from './Markdown';
import type { Heading } from './parse';

/** The line, in pixels from the top of the window, that a heading crosses to become the current one. */
const LINE = 150;

function useCurrent(headings: Heading[]): string | undefined {
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    let hold = 0;
    const els = headings.map((h) => document.getElementById(h.id)).filter((el) => el !== null);
    const find = () => {
      if (Date.now() < hold) return;
      setCurrent(els.findLast((el) => el.getBoundingClientRect().top <= LINE)?.id);
    };
    const watch = new IntersectionObserver(find, { rootMargin: `-${LINE}px 0px 0px 0px`, threshold: [0, 1] });
    els.forEach((el) => watch.observe(el));
    // A heading near the end of the page cannot reach the line, so the one that was asked for is taken at its word.
    const stop = onTarget((id) => {
      if (!els.some((el) => el.id === id)) return;
      hold = Date.now() + 1000;
      setCurrent(id);
    });
    return () => { watch.disconnect(); stop(); };
  }, [headings]);
  return current;
}

/** "On this page": the headings, with the page's shape beside the one being read. */
export function Toc({ headings, shape }: { headings: Heading[]; shape: ShapeName }) {
  const current = useCurrent(headings);
  const list = useRef<HTMLUListElement>(null);
  const [y, setY] = useState<number>();
  useLayoutEffect(() => {
    const here = list.current?.querySelector<HTMLElement>('[aria-current]');
    if (!here) { setY(undefined); return; }
    setY(here.offsetTop + Math.min(here.offsetHeight, 36) / 2);
    const box = list.current!.parentElement!;
    if (here.offsetTop < box.scrollTop + 40 || here.offsetTop + here.offsetHeight > box.scrollTop + box.clientHeight - 40) box.scrollTo({ top: here.offsetTop - box.clientHeight / 3 });
  }, [current]);
  return (
    <nav className="docs-toc toc" aria-label="On this page">
      <p>On this page</p>
      <ul ref={list}>
        {headings.map((h) => <li key={h.id} data-depth={h.depth}><Jump id={h.id} aria-current={current === h.id ? 'location' : undefined}>{h.text}</Jump></li>)}
      </ul>
      {y === undefined ? null : <span className="docs-here" style={{ transform: `translateY(${y}px)` }}><ShapeSvg shape={shape} /></span>}
    </nav>
  );
}

/** The same list folded into one row, where there is no room for it beside the article. */
export function TocFold({ headings }: { headings: Heading[] }) {
  const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => onTarget(() => { if (box.current) box.current.open = false; }), []);
  return (
    <details ref={box} className="docs-fold toc">
      <summary><span>On this page</span></summary>
      <ul>{headings.filter((h) => h.depth === 2).map((h) => <li key={h.id}><Jump id={h.id}>{h.text}</Jump></li>)}</ul>
    </details>
  );
}
