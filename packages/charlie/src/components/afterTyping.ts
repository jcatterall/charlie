import { useCallback, useEffect, useLayoutEffect, useReducer, useRef } from 'react';

type WhenStill = (done: () => void) => void;
const wheels: WhenStill[] = [];

/**
 * For a time or date wheel, or anything else on the page that is still moving when the finger has gone. Every `Button` pressed meanwhile
 * waits for it, so Save keeps the time the wheel stops on and not the one before. `whenStill` calls `done` once it has stopped and
 * set its value: at once, if it is not moving.
 */
export function useButtonsWaitFor(whenStill: WhenStill): void {
  const latest = useRef(whenStill);
  useLayoutEffect(() => { latest.current = whenStill; });
  useEffect(() => {
    const wheel: WhenStill = (done) => latest.current(done);
    wheels.push(wheel);
    return () => { wheels.splice(wheels.indexOf(wheel), 1); };
  }, []);
}

/**
 * The `onPress` of a button of your own that saves. It runs once any wheel has stopped (`useButtonsWaitFor`) and the page is drawn with everything typed or chosen before it. A busy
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
  return useCallback(() => {
    const wheel = wheels[wheels.length - 1];
    if (wheel) wheel(ask);
    else ask();
  }, []);
}
