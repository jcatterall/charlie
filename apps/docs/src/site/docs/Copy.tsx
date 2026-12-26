import { LineIcon, type LineIconName } from '../icons';
import { useCopy } from './useCopy';

/** Copies text, then turns into a tick for a moment. `words` shows its name; without it the name is for screen readers. */
export function Copy({ text, label, icon = 'copy', words, className }: { text: string | (() => string); label: string; icon?: LineIconName; words?: boolean; className?: string }) {
  const { state, said, copy } = useCopy();
  return (
    <>
      <button type="button" className={`docs-copy ${className ?? ''}`} data-state={state} aria-label={words ? undefined : label} title={words ? undefined : label} onClick={() => copy(typeof text === 'string' ? text : text())}>
        <span className="docs-copy-icon"><LineIcon name={icon} /><LineIcon name="check" /></span>
        {words ? <span>{said || label}</span> : null}
      </button>
      <span className="sr" role="status">{said}</span>
    </>
  );
}
