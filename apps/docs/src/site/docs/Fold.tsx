import { useEffect, useRef, type ReactNode } from 'react';

import { onTarget } from './jump';
import type { Heading } from './parse';

/** A component's finer points, folded. A link to the heading or to anything inside unfolds them, as does the browser's own find. */
export function Fold({ heading, children }: { heading: Heading; children: ReactNode }) {
  const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => onTarget((id) => {
    if (box.current?.contains(document.getElementById(id))) box.current.open = true;
  }), []);
  return (
    <details ref={box} className="docs-props-box docs-extra">
      <summary><h3 id={heading.id}>{heading.text}</h3></summary>
      <div className="docs-extra-in">{children}</div>
    </details>
  );
}
