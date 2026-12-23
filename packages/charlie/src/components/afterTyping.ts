import { useLayoutEffect, useReducer, useRef } from 'react';

/**
 * The `onPress` of a button of your own that saves. It runs once the page is drawn with everything typed or chosen before it. A busy
 * phone hands over the last letters and the tap on Save together, while the button still holds the page from before them: "6.25" was
 * saved as 6. `Button` has it already.
 */
export function useAfterTyping(run: (() => void) | undefined): () => void {
  const [asked, ask] = useReducer((n: number) => n + 1, 0);
  const done = useRef(0);
  useLayoutEffect(() => {
    while (done.current < asked) {
      done.current++;
      run?.();
    }
  });
  return ask;
}
