import { render, screen } from '@testing-library/react-native';
import { Platform, Text } from 'react-native';
import type { LayoutAnimationsValues } from 'react-native-reanimated';

import { againstSheet, StandsStill } from '../components/StandsStill';

const at = (y: number, height: number) => ({ y, height });
const values = (from: ReturnType<typeof at>, to: ReturnType<typeof at>) => ({
  currentOriginX: 0, currentOriginY: from.y, currentWidth: 300, currentHeight: from.height, targetOriginX: 0, targetOriginY: to.y, targetWidth: 300, targetHeight: to.height,
}) as LayoutAnimationsValues;

afterEach(() => { jest.restoreAllMocks(); });

it('starts what is below a new choice with its foot where it was, at its new size', () => {
  const { initialValues, animations } = againstSheet(values(at(100, 400), at(230, 420)));
  expect(initialValues).toEqual({ originX: 0, originY: 80, width: 300, height: 420 });
  expect(Object.keys(animations)).toEqual(['originY']);
});

it.each([['ios', 1], ['android', 0]] as const)('on %s, slides against the sheet in %i place', async (os, slides) => {
  jest.replaceProperty(Platform, 'OS', os);
  await render(<StandsStill><Text>Basil</Text></StandsStill>);
  expect(screen.getByText('Basil')).toBeTruthy();
  expect(screen.queryAllByTestId('stands-still')).toHaveLength(slides);
});
