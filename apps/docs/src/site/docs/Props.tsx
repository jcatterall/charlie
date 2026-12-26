import type { Token, Tokens } from 'marked';
import { useEffect, useRef, type ReactNode } from 'react';

import { onTarget } from './jump';

/** A component's props, one row each. More than four start folded, and unfold for a link to their heading. */
export function Props({ table, of, anchor, inline }: { table: Tokens.Table; of: string; anchor?: string; inline: (tokens: Token[]) => ReactNode }) {
  const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => onTarget((id) => { if (id === anchor && box.current) box.current.open = true; }), [anchor]);
  const list = (
    <ul className="docs-props">
      {table.rows.map((row, i) => {
        const [name, type, fallback, use] = row;
        const required = fallback?.text === 'required';
        return (
          <li key={i}>
            <p className="docs-prop-name">{inline(name.tokens)}{required ? <span className="docs-required">Required</span> : null}</p>
            {type ? <p className="docs-prop-type"><span className="sr">Type: </span>{inline(type.tokens)}</p> : null}
            {use ? <p className="docs-prop-use">{inline(use.tokens)}</p> : null}
            {fallback && !required && fallback.text !== 'none' ? <p className="docs-prop-default">Default {inline(fallback.tokens)}</p> : null}
          </li>
        );
      })}
    </ul>
  );
  const n = table.rows.length;
  if (n <= 4) return <div className="docs-props-box">{list}</div>;
  return (
    <details ref={box} className="docs-props-box">
      <summary><span>{n} props<span className="sr"> of {of}</span></span></summary>
      {list}
    </details>
  );
}
