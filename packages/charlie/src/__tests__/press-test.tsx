import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Block } from '../components/Block';
import { Button, Chip, Segmented, Text } from '../components/primitives';
import { Tile } from '../components/patterns';
import { Press } from '../components/press';
import { pressFade } from '../theme';
import { styleNow, styleOf } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

let mockReduced = false;
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return { ...actual, __esModule: true, default: actual.default, useReducedMotion: () => mockReduced };
});

const look = (node: Parameters<typeof styleNow>[0]) => {
  const { opacity, transform } = styleNow(node) as { opacity: number; transform: { scale: number }[] };
  return { opacity, scale: transform[0]!.scale };
};
const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });
const button = () => screen.getByRole('button');
/** A finger that lands and stays. */
const land = async () => {
  await fireEvent(button(), 'pressIn');
  await wait(120);
};

describe('a pressed control', () => {
  beforeEach(() => { mockReduced = false; jest.useFakeTimers(); });
  afterEach(() => jest.useRealTimers());

  it.each([
    ['a block', <Block key="b" area="mint" label="Water" onPress={() => {}}><Text>Water</Text></Block>, pressFade.slight],
    ['a button', <Button key="b" label="Save plant" onPress={() => {}} />, pressFade.light],
    ['a chip', <Chip key="c" label="Large" onPress={() => {}} />, pressFade.light],
    ['a tile', <Tile key="t" title="Water" onPress={() => {}} />, pressFade.slight],
    ['one of your own', <Press key="p" fade="strong" accessibilityRole="button" style={{ padding: 4 }} onPress={() => {}}><Text>Water</Text></Press>, pressFade.strong],
  ])('%s fades and gives way, and comes back to rest', async (_name, control, faded) => {
    await render(control);
    expect(look(button())).toEqual({ opacity: 1, scale: 1 });
    await land();
    expect(look(button()).opacity).toBeCloseTo(faded);
    expect(look(button()).scale).toBeCloseTo(0.97);
    await fireEvent(button(), 'pressOut');
    await wait(1000);
    expect(look(button()).opacity).toBeCloseTo(1);
    expect(look(button()).scale).toBeCloseTo(1);
  });

  it('a segment only fades, so it never comes away from its neighbours', async () => {
    await render(<Segmented options={[['day', 'Day'], ['week', 'Week']]} value="day" onChange={() => {}} />);
    const week = screen.getByRole('tab', { name: 'Week' });
    await fireEvent(week, 'pressIn');
    await wait(120);
    expect(look(week).opacity).toBeCloseTo(pressFade.strong);
    expect(look(week).scale).toBe(1);
  });

  it('only fades, at once, with Reduce Motion on', async () => {
    mockReduced = true;
    await render(<Button label="Save plant" onPress={() => {}} />);
    await fireEvent(button(), 'pressIn');
    await wait(16);
    expect(look(button())).toEqual({ opacity: pressFade.light, scale: 1 });
    await fireEvent(button(), 'pressOut');
    await wait(16);
    expect(look(button())).toEqual({ opacity: 1, scale: 1 });
  });

  it('acts on the tap itself, before any of the movement', async () => {
    const save = jest.fn();
    await render(<Button label="Save plant" onPress={save} />);
    await fireEvent.press(button());
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('a button switched off is faint, and is still its own colour and size', async () => {
    await render(<Button label="Save plant" disabled onPress={() => {}} />);
    expect(styleOf(button())).toMatchObject({ opacity: 0.4, minHeight: 54 });
  });
});
