import { fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, Text, View } from 'react-native';

import { CARD_H, ListCard } from '../components/grid';
import { GroupRow } from '../components/lists';
import { defaultTheme } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const before = Dimensions.get('window');
const textScale = (fontScale: number) => Dimensions.set({ window: { ...before, fontScale }, screen: { ...before, fontScale } });
beforeEach(() => textScale(1));
afterAll(() => Dimensions.set({ window: before, screen: before }));

const open = jest.fn();
const row = jest.fn();
beforeEach(() => jest.clearAllMocks());

const rows = [
  <GroupRow key="tomatoes" title="Feed the tomatoes" subtitle="By Ada" onPress={row} />,
  <GroupRow key="basil" title="Water the basil" subtitle="By Ben" onPress={row} />,
];
const card = ({ children = rows, ...props }: Partial<Parameters<typeof ListCard>[0]> = {}) => (
  <ListCard size="full" title="Tasks" link={{ label: 'All', spoken: 'All of this week’s tasks', onPress: open }} value="3 left" detail="Feed the tomatoes" {...props}>{children}</ListCard>
);

describe('ListCard', () => {
  it('is a white card with a title, one link and its rows at full width', async () => {
    await render(card());
    expect(screen.getByRole('header', { name: 'Tasks' })).toBeTruthy();
    const link = screen.getByRole('button', { name: 'All of this week’s tasks' });
    expect(tapHeight(link)).toBeGreaterThanOrEqual(TOUCH);
    await fireEvent.press(link);
    await fireEvent.press(screen.getByRole('button', { name: 'Water the basil, By Ben' }));
    expect(open).toHaveBeenCalledTimes(1);
    expect(row).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('3 left')).toBeNull();
  });

  it('draws a line above each child, and just one above a single child that holds all the rows', async () => {
    const { rerender } = await render(card());
    expect(screen.getByTestId('list-card-rows').children).toHaveLength(2);
    await rerender(card({ children: <View><Text>One</Text><Text>Two</Text></View> }));
    const lines = screen.getByTestId('list-card-rows').children;
    expect(lines).toHaveLength(1);
    expect(styleOf(lines[0] as never).borderTopWidth).toBe(1);
  });

  it('is a figure and a line at half width, at the shared height, and all of it is the link', async () => {
    await render(card({ size: 'half' }));
    const half = screen.getByRole('button', { name: 'Tasks, 3 left, Feed the tomatoes' });
    expect(styleOf(half)).toMatchObject({ minHeight: CARD_H, backgroundColor: defaultTheme.palettes.light.surface });
    expect(styleOf(half).height).toBeUndefined();
    expect(screen.queryByText('Water the basil')).toBeNull();
    await fireEvent.press(half);
    expect(open).toHaveBeenCalledTimes(1);
  });

  it.each(['full', 'half'] as const)('presses nothing while cards are edited, at %s width', async (size) => {
    await render(card({ size, editing: true }));
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.queryByText('All')).toBeNull();
    await fireEvent.press(screen.getByText('Feed the tomatoes', { includeHiddenElements: true }));
    expect(open).not.toHaveBeenCalled();
    expect(row).not.toHaveBeenCalled();
  });

  it.each(['full', 'half'] as const)('starts editing on a long press and offers it to a screen reader, at %s width', async (size) => {
    const edit = jest.fn();
    await render(card({ size, onLongPress: edit, longPressLabel: 'Edit' }));
    const link = screen.getByRole('button', { name: size === 'full' ? 'All of this week’s tasks' : /^Tasks/ });
    await fireEvent(link, 'longPress');
    await fireEvent(link, 'accessibilityAction', { nativeEvent: { actionName: 'Edit' } });
    expect(edit).toHaveBeenCalledTimes(2);
  });

  it.each(['full', 'half'] as const)('wraps its words at large text, at %s width', async (size) => {
    textScale(3);
    await render(card({ size }));
    for (const text of ['Tasks', 'Feed the tomatoes', size === 'full' ? 'All' : '3 left']) expect(screen.getByText(text).props.numberOfLines).toBeUndefined();
  });

  it('takes the height of a grid of other cards', async () => {
    await render(card({ size: 'half', minHeight: 122 }));
    expect(styleOf(screen.getByRole('button'))).toMatchObject({ minHeight: 122 });
  });

  it('offers its long press to a screen reader by name', async () => {
    const onLongPress = jest.fn();
    await render(card({ size: 'half', onLongPress, longPressLabel: 'Edit' }));
    await fireEvent(screen.getByRole('button'), 'accessibilityAction', { nativeEvent: { actionName: 'Edit' } });
    expect(onLongPress).toHaveBeenCalledTimes(1);
  });

  it('folds to its title alone, and opens again', async () => {
    const onCollapse = jest.fn();
    const { rerender } = await render(card({ onCollapse, foldedTag: { label: '2', spoken: '2 due', area: 'apricot' } }));
    const title = screen.getByRole('button', { name: 'Tasks', expanded: true });
    expect(tapHeight(title)).toBeGreaterThanOrEqual(TOUCH);
    await fireEvent.press(title);
    expect(onCollapse).toHaveBeenLastCalledWith(true);
    expect(screen.queryByText('2')).toBeNull();
    await rerender(card({ onCollapse, collapsed: true, foldedTag: { label: '2', spoken: '2 due', area: 'apricot' }, minHeight: 122 }));
    expect(screen.getByText('2')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tasks' }).props.accessibilityValue).toEqual({ text: '2 due' });
    expect(screen.queryByText('Water the basil')).toBeNull();
    expect(screen.queryByText(/3 left|Feed the tomatoes/, { includeHiddenElements: true })).toBeNull();
    expect(screen.getByRole('button', { name: 'All of this week’s tasks' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Tasks', expanded: false }));
    expect(onCollapse).toHaveBeenLastCalledWith(false);
    expect(open).not.toHaveBeenCalled();
  });

  it('stays folded while cards are edited, and its title presses nothing', async () => {
    await render(card({ onCollapse: jest.fn(), collapsed: true, editing: true }));
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.getByText('Tasks')).toBeTruthy();
    expect(screen.queryByText('Water the basil')).toBeNull();
  });

  it('starts editing on a long press of its title', async () => {
    const edit = jest.fn();
    await render(card({ onCollapse: jest.fn(), onLongPress: edit, longPressLabel: 'Edit' }));
    await fireEvent(screen.getByRole('button', { name: 'Tasks' }), 'longPress');
    expect(edit).toHaveBeenCalledTimes(1);
  });
});

it('draws a picture before its title at every size, for the eye only', async () => {
  const { rerender } = await render(card({ icon: 'checklist' }));
  for (const props of [{ size: 'full' as const }, { size: 'half' as const }, { onCollapse: () => {} }, { onCollapse: () => {}, collapsed: true }]) {
    await rerender(card({ icon: 'checklist', ...props }));
    expect(screen.getByTestId('icon-checklist', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText('Tasks')).toBeTruthy();
  }
  await rerender(card());
  expect(screen.queryByTestId('icon-checklist', { includeHiddenElements: true })).toBeNull();
});
