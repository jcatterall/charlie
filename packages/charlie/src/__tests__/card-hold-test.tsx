import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { BlockGrid, GestureRoot, ListCard } from '../components/grid';
import { GroupRow, ListRow } from '../components/lists';
import { TimelineItem } from '../components/Timeline';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const open = jest.fn();
const edit = jest.fn();
const rows = [<TimelineItem key="a" title="Timeline row" onPress={open} />, <ListRow key="b" label="List row" value="1" onPress={open} />, <GroupRow key="c" title="Group row" onPress={open} />];

// A finger held still on a row opened the row when it was lifted, and editing never started.
it.each([/Timeline row/, /List row/, /Group row/])('holding %s in a card on the grid starts editing, as holding the card does', async (name) => {
  await render(
    <GestureRoot>
      <BlockGrid editing={false} onEdit={edit} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}}
        items={[{ key: 'tasks', size: 'full', label: 'Tasks', children: <ListCard size="full" title="Tasks" value="3" link={{ label: 'All', onPress: () => {} }}>{rows}</ListCard> }]} />
    </GestureRoot>);
  await fireEvent(screen.getByTestId('grid-card-tasks').parent!.parent!, 'layout', { nativeEvent: { layout: { width: 370, height: 104 } } });
  edit.mockClear();
  await fireEvent(screen.getByRole('button', { name }), 'longPress');
  expect(edit).toHaveBeenCalledTimes(1);
  expect(open).not.toHaveBeenCalled();
});

it('letting go after a hold does not open the row, though the card is being edited by then', async () => {
  const grid = (editing: boolean) => (
    <GestureRoot>
      <BlockGrid editing={editing} onEdit={edit} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}}
        items={[{ key: 'tasks', size: 'full', label: 'Tasks', children: rows[0] }]} />
    </GestureRoot>);
  const { rerender } = await render(grid(false));
  await fireEvent(screen.getByTestId('grid-card-tasks').parent!.parent!, 'layout', { nativeEvent: { layout: { width: 370, height: 104 } } });
  jest.useFakeTimers();
  edit.mockClear();
  open.mockClear();
  const row = () => screen.getByLabelText('Timeline row', { includeHiddenElements: true });
  const touch = { nativeEvent: { pageX: 5, pageY: 5, timestamp: 0 }, persist: () => {}, currentTarget: { measure: () => {} } };
  await act(async () => { row().props.onResponderGrant(touch); jest.advanceTimersByTime(600); });
  expect(edit).toHaveBeenCalledTimes(1);
  await rerender(grid(true));
  await act(async () => { row().props.onResponderRelease(touch); jest.advanceTimersByTime(600); });
  expect(open).not.toHaveBeenCalled();
  jest.useRealTimers();
});

it('a row off a grid has no hold of its own', async () => {
  await render(<TimelineItem title="Timeline row" onPress={open} />);
  expect(screen.getByRole('button', { name: /Timeline row/ }).props.onLongPress).toBeUndefined();
});
