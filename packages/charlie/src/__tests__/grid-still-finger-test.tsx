import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import type { SortableFlexProps } from 'react-native-sortables';

import { BlockGrid, GestureRoot } from '../components/grid';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

// No finger can drag under jest, so this keeps what the grid asks of the drag layout.
const mockAsked: { current: SortableFlexProps } = { current: {} as SortableFlexProps };
jest.mock('react-native-sortables', () => {
  const { View } = require('react-native');
  const React = require('react');
  return { __esModule: true, default: { Flex: (props: SortableFlexProps) => { mockAsked.current = props; return React.createElement(View, null, props.children); } } };
});

const finger = (absoluteX: number, absoluteY: number) =>
  act(async () => mockAsked.current.onDragMove!({ fromIndex: 0, key: 'tasks', touchData: { id: 0, x: 0, y: 0, absoluteX, absoluteY } }));

// A card held by its lower half was centred on the finger, which put the middle of a tall one over the card below, and the two swapped.
// Held near the foot of the page it also set the page scrolling, and the cards moved under the finger.
it('moves no card while the finger that picked one up is still, however tall the card and wherever it is held', async () => {
  await render(
    <GestureRoot>
      <BlockGrid editing={false} items={['tasks', 'sown'].map((key) => ({ key, size: 'full', label: key, children: <Text>{key}</Text> }))}
        onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} />
    </GestureRoot>);
  await fireEvent(screen.getByTestId('grid-card-tasks').parent!.parent!, 'layout', { nativeEvent: { layout: { width: 370, height: 104 } } });
  expect(mockAsked.current.enableActiveItemSnap).toBe(false);
  expect(mockAsked.current.autoScrollMaxVelocity).toBe(0);

  await finger(200, 700);
  await finger(203, 704);
  expect(mockAsked.current.autoScrollMaxVelocity).toBe(0);
  await finger(203, 712);
  expect(mockAsked.current.autoScrollMaxVelocity).toBeGreaterThan(0);

  await act(async () => mockAsked.current.onDragEnd!({ fromIndex: 0, toIndex: 0, key: 'tasks', indexToKey: [], keyToIndex: {}, order: (data) => data }));
  expect(mockAsked.current.autoScrollMaxVelocity).toBe(0);
});
