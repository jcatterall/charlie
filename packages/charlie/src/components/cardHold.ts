import { createContext, useContext } from 'react';

/** How long a press is held before a card lifts for editing. */
export const LIFT_MS = 350;

/** Starts editing the grid a card is on. */
export const StartEditing = createContext<(() => void) | undefined>(undefined);

/**
 * What holding a card does, for a row of your own inside a `ListCard`: give it to the row's `onLongPress`, or a finger held still on
 * the row opens the row instead. Undefined off a `BlockGrid` and while editing.
 */
export const useCardHold = () => {
  const start = useContext(StartEditing);
  return start && { onLongPress: start, delayLongPress: LIFT_MS };
};
