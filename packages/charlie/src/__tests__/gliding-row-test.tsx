import { render, screen, within } from '@testing-library/react-native';
import { Text } from 'react-native';

import { glideRow, GlidingRow, leaping, leapRow } from '../components/GlidingRow';
import { defaultTheme } from '../theme';
import { styleOf } from './helpers';

// Each stand-in gives the time it is over and what it ends on, so the moves can be read as numbers.
jest.mock('react-native-reanimated', () => ({
  ...jest.requireActual('react-native-reanimated'), __esModule: true, default: jest.requireActual('react-native-reanimated').default,
  withTiming: (to: number, { duration }: { duration: number }) => [{ to, duration }],
  withDelay: (delay: number, then: object[]) => [{ delay }, ...then],
  withSequence: (...steps: object[][]) => steps.flat(),
}));

const row = (from: number, to: number, move = glideRow) => move({
  currentOriginX: 0, currentOriginY: from, currentWidth: 300, currentHeight: 60, currentGlobalOriginX: 0, currentGlobalOriginY: from,
  targetOriginX: 0, targetOriginY: to, targetWidth: 300, targetHeight: 60, targetGlobalOriginX: 0, targetGlobalOriginY: to, windowWidth: 390, windowHeight: 844,
} as unknown as Parameters<typeof glideRow>[0]);
const over = (steps: unknown) => (steps as { delay?: number; duration?: number }[]).reduce((sum, s) => sum + (s.delay ?? 0) + (s.duration ?? 0), 0);

it('a row that passes others is never seen between its two places', () => {
  const { opacity, originY } = row(0, 180, leapRow).animations as Record<string, { to?: number; delay?: number; duration?: number }[]>;
  expect(opacity![0]).toEqual({ to: 0, duration: 70 });
  expect(originY).toEqual([{ delay: 70 }, { to: 180, duration: 0 }]);
  expect(opacity!.at(-1)).toMatchObject({ to: 1 });
});

it('a row that makes room glides in full view, up or down, and every row has arrived within 0.28 seconds', () => {
  expect(row(60, 0).animations).toMatchObject({ originY: [{ to: 0, duration: 280 }], opacity: [{ to: 1, duration: 0 }] });
  expect(row(0, 60).animations).toMatchObject({ originY: [{ to: 60, duration: 280 }], opacity: [{ to: 1, duration: 0 }] });
  for (const { animations } of [row(0, 180, leapRow), row(180, 0, leapRow), row(60, 0)]) {
    for (const steps of Object.values(animations)) expect(over(steps)).toBeLessThanOrEqual(280);
  }
});

it.each([
  ['sent to the end', 'abcd', 'bcda', 'a'],
  ['back at the start after Undo', 'bcda', 'abcd', 'a'],
  ['one of two that changed places, the one sent down', 'abcd', 'bacd', 'a'],
  ['two sent down together', 'abcd', 'cdab', 'ab'],
  ['none, for one added at the start', 'bcd', 'abcd', ''],
  ['none, for one taken away', 'abcd', 'acd', ''],
])('the row that passes others is %s', (_, before, after, leaps) => {
  expect(leaping([...before], [...after]).join('')).toBe(leaps);
});

it('draws its line inside the part that glides, and only when asked', async () => {
  const { rerender } = await render(<GlidingRow line><Text>Basil</Text></GlidingRow>);
  const line = within(screen.getByTestId('gliding-row')).getByTestId('gliding-row-line');
  expect(styleOf(line)).toMatchObject({ borderTopWidth: 1, borderTopColor: defaultTheme.palettes.light.line });
  expect(screen.getByTestId('gliding-row').props.layout).toBe(glideRow);
  await rerender(<GlidingRow leaps><Text>Basil</Text></GlidingRow>);
  expect(screen.queryByTestId('gliding-row-line')).toBeNull();
  expect(screen.getByTestId('gliding-row').props.layout).toBe(leapRow);
});
