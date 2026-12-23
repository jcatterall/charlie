import { useLayoutEffect, useReducer, useRef } from 'react';

/** Whether letters have been typed, or a wheel turned, that the page has not been drawn with yet. */
let undrawn = false;
/** Whether a finger came down in the batch of touches React Native is handing over now. */
let landed = false;

/**
 * Told of every touch as it lands, by `DoubleTapShield` or a shield of your own. A finger is down for longer than React Native takes to
 * hand its touches over, so a press in the same batch as its own landing was kept back by a busy phone, perhaps with the choice tapped
 * just before it.
 */
export function touchLanded() {
  landed = true;
  queueMicrotask(() => { landed = false; });
}

/** The `onChange` of a field or a wheel of your own, which also notes that what it holds is not on the page until it is drawn again. */
export function useTyping<T>(onChange: (value: T) => void): (value: T) => void {
  useLayoutEffect(() => { undrawn = false; });
  return (value) => {
    undrawn = true;
    onChange(value);
  };
}

/**
 * The `onPress` of a button of your own that saves. It runs at once, unless what was typed or chosen before it may not be drawn yet:
 * then it waits for that. When the phone is busy, React Native hands over the last letters or choice and the tap on Save together,
 * while the button still holds the page from before them: "6.25" was saved as 6. `Button` has it already.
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
  return () => (undrawn || landed ? ask() : run?.());
}
