import { useLayoutEffect, useReducer, useRef } from 'react';

/** Whether letters have been typed that the page has not been drawn with yet. */
let undrawn = false;

/** A field's `onChange`, which also notes that its letters are not on the page until the field is drawn again. */
export function useTyping(onChange: (text: string) => void): (text: string) => void {
  useLayoutEffect(() => { undrawn = false; });
  return (text) => {
    undrawn = true;
    onChange(text);
  };
}

/**
 * Runs a press at once, unless letters typed before it are not drawn yet: then it waits for them. When the phone is busy, React
 * Native hands over the last letters and the tap on Save together, while the button still holds the page from before those
 * letters: "6.25" was saved as 6.
 */
export function useAfterTyping(run: (() => void) | undefined): () => void {
  const [asked, ask] = useReducer((n: number) => n + 1, 0);
  const done = useRef(0);
  useLayoutEffect(() => {
    while (done.current < asked) {
      done.current++;
      undrawn = false;
      run?.();
    }
  });
  return () => (undrawn ? ask() : run?.());
}
