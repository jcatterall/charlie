import { useEffect, useRef, useState } from 'react';

/** Copies text, and says how it went for a moment. */
export function useCopy() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async (text: string) => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
    timer.current = setTimeout(() => setState('idle'), 1800);
  };
  return { state, said: state === 'copied' ? 'Copied' : state === 'failed' ? 'Could not copy' : '', copy };
}
