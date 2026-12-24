import { fireEvent, render, screen } from '@testing-library/react-native';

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

it('a row off a grid has no hold of its own', async () => {
  await render(<TimelineItem title="Timeline row" onPress={open} />);
  expect(screen.getByRole('button', { name: /Timeline row/ }).props.onLongPress).toBeUndefined();
});
