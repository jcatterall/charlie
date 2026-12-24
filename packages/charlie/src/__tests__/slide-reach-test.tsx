import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Platform } from 'react-native';

import { Button } from '../components/primitives';
import { StandsStill } from '../components/StandsStill';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const laidOut = (y: number, height: number) => fireEvent(screen.getByTestId('stands-still'), 'layout', { nativeEvent: { layout: { x: 0, y, width: 300, height } } });
const reach = () => screen.getByRole('button', { name: 'Save' }).props.hitSlop;

// An iPhone takes a tap on a sliding sheet where the sheet will be, not where it is drawn.
it.each([['grows', 148, { top: 0, bottom: 48 }], ['shrinks', 60, { top: 40, bottom: 0 }]])('a button takes taps where it is drawn while the sheet %s, and only then', async (_, y, expected) => {
  jest.useFakeTimers();
  jest.replaceProperty(Platform, 'OS', 'ios');
  try {
    await render(<StandsStill><Button label="Save" onPress={() => {}} /></StandsStill>);
    await laidOut(100, 200);
    expect(reach()).toBe(0);
    await laidOut(y, 200);
    expect(reach()).toEqual(expected);
    await act(async () => { jest.advanceTimersByTime(700); });
    expect(reach()).toBe(0);
  } finally {
    jest.useRealTimers();
    jest.restoreAllMocks();
  }
});
