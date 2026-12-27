import { useEffect, useRef, useState } from 'react';

import { LineIcon } from '../icons';

/** Copies `text`. The words and the tick change where they are, and a screen reader hears "Copied". */
export function CopyButton({ text, label = 'Copy', className, name, solid }: { text: string; label?: string; className?: string; name?: string; solid?: boolean }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    window.clearTimeout(timer.current);
    try { await navigator.clipboard.writeText(text); setState('copied'); } catch { setState('failed'); }
    timer.current = window.setTimeout(() => setState('idle'), 2400);
  };
  const said = state === 'copied' ? 'Copied' : state === 'failed' ? 'Could not copy' : '';
  return (
    <>
      <button type="button" className={`home-copy-button ${className ?? ''}`} aria-label={name} data-solid={solid ? '' : undefined} onClick={copy}>
        <LineIcon name={state === 'copied' ? 'check' : 'copy'} />
        <span className="home-swap"><span aria-hidden={!!said} data-off={!!said || undefined}>{label}</span>{said ? <span>{said}</span> : null}</span>
      </button>
      <span className="sr" role="status">{said}</span>
    </>
  );
}
