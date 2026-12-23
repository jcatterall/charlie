import { Platform } from 'react-native';

/** The web reads `selected` on a button as nothing; `aria-pressed` is how a browser says a toggle button is on. */
export const pressedOnWeb = (on: boolean) => (Platform.OS === 'web' ? { 'aria-pressed': on } : {});

/** For a part that is only for the eye, because its words are read elsewhere: no screen reader stops on it, on a phone or the web. */
export const forTheEye = { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
