const TICK_MS = 30;

/**
 * Runs `done` once the phone has been listening for `ms`. A plain timer also runs down while the phone is too busy to hear a tap, and
 * may be up before a tap made meanwhile is handed over. Here a freeze, however long, counts for no more than two ticks.
 * Gives back a function that calls it off.
 */
export function afterListening(ms: number, done: () => void): () => void {
  let left = ms;
  let timer: ReturnType<typeof setTimeout>;
  const listen = () => {
    const from = performance.now();
    timer = setTimeout(() => {
      left -= Math.min(performance.now() - from, 2 * TICK_MS);
      if (left > 0) listen();
      else done();
    }, Math.min(TICK_MS, left));
  };
  listen();
  return () => clearTimeout(timer);
}
