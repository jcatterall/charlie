import { createContext } from 'react';

/** How much further down (or up, below 0) a button takes a tap while the sheet it stands on slides to a new height. See `StandsStill`. */
export const SlideReach = createContext(0);
