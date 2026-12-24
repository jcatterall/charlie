import { fireEvent, render, screen } from '@testing-library/react-native';

import { GroupRow, ListGroup, ListRow } from '../components/lists';
import { Button } from '../components/primitives';
import { defaultTheme } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

let mockFontScale = 1;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => ({ width: 390, height: 844, scale: 3, fontScale: mockFontScale }) }));

const color = defaultTheme.palettes.light;

/** Plain content: one stop with its sentence, no button role, and no disabled state for a screen reader to call "dimmed". */
const plain = (name: string) => {
  const node = screen.getByLabelText(name);
  expect(node.props.accessible).toBe(true);
  expect(node.props.accessibilityRole).toBeUndefined();
  expect(node.props.accessibilityState?.disabled).toBeUndefined();
  return node;
};

describe('a row that only tells', () => {
  it('is one plain stop read as a sentence, never a button switched off', async () => {
    await render(<>
      <ListRow label="Version" value="1.4" />
      <ListRow label="Longest gap" value="3h" detail="Tue, 00:53" />
      <ListGroup><GroupRow title="Alex" subtitle="Parent" value="This phone" /></ListGroup>
    </>);
    plain('Version, 1.4');
    plain('Longest gap, 3h, Tue, 00:53');
    plain('Alex, Parent, This phone');
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
  it('leaves its children their own names', async () => {
    await render(<ListRow label="Units"><Button label="Change" size="sm" onPress={() => {}} /></ListRow>);
    expect(screen.getByRole('button', { name: 'Change' })).toBeTruthy();
    expect(screen.queryByLabelText('Units')).toBeNull();
  });
});

describe('a row that does something', () => {
  it('is a button that says what it shows, unless given a label', async () => {
    const onPress = jest.fn();
    await render(<ListGroup>
      <GroupRow title="Tomatoes" subtitle="2 litres" value="09:10" onPress={onPress} />
      <GroupRow title="Basil" value="08:40" label="Basil watered at 08:40" onPress={() => {}} />
    </ListGroup>);
    await fireEvent.press(screen.getByRole('button', { name: 'Tomatoes, 2 litres, 09:10' }));
    expect(onPress).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Basil watered at 08:40' })).toBeTruthy();
  });
});

describe('the lines and arrows of a list', () => {
  it('has a line between rows, set in to their margin, and none above the first', async () => {
    await render(<ListGroup><GroupRow title="Basil" /><GroupRow title="Fern" /><GroupRow title="Moss" /></ListGroup>);
    const lines = screen.getAllByTestId('list-divider');
    expect(lines).toHaveLength(2);
    expect(styleOf(lines[0]!)).toMatchObject({ height: 1, marginHorizontal: 16 });
  });
  it('pulls an arrow at the end of a row out to the margin, but not one with a control after it', async () => {
    await render(<ListGroup><GroupRow title="Basil" onPress={() => {}} /></ListGroup>);
    expect((styleOf(screen.getByTestId('arrow-at-edge')) as { marginRight: number }).marginRight).toBeLessThan(0);
    await render(<ListGroup><GroupRow title="Basil" onPress={() => {}} trailing={<ListRow label="Add" />} /></ListGroup>);
    expect(screen.queryByTestId('arrow-at-edge')).toBeNull();
  });
});

describe('GroupRow onLongPress', () => {
  it('holding a row does that and opens nothing, and a screen reader is offered it by name beside Remove', async () => {
    const open = jest.fn(), hold = jest.fn();
    await render(<GroupRow title="Vitamin D" onPress={open} onLongPress={hold} longPressLabel="Reorder" onRemove={() => {}} />);
    const row = screen.getByRole('button', { name: 'Vitamin D' });
    expect(row.props.accessibilityActions.map((a: { label: string }) => a.label)).toEqual(['Reorder', 'Remove']);
    await fireEvent(row, 'longPress');
    await fireEvent(row, 'accessibilityAction', { nativeEvent: { actionName: 'hold' } });
    expect(hold).toHaveBeenCalledTimes(2);
    expect(open).not.toHaveBeenCalled();
  });
});

describe('GroupRow onRemove', () => {
  it('shows Remove as a named 48-point button on a row that opens nothing, and keeps the swipe and the action', async () => {
    const onRemove = jest.fn();
    await render(<GroupRow title="Sam" subtitle="Parent" onRemove={onRemove} />);
    const remove = screen.getByRole('button', { name: 'Remove Sam' });
    expect(tapHeight(remove)).toBeGreaterThanOrEqual(TOUCH);
    expect(styleOf(remove).minWidth).toBeGreaterThanOrEqual(TOUCH);
    expect(styleOf(screen.getByText('Remove'))).toMatchObject({ color: color.danger });
    await fireEvent.press(remove);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('swipe-to-remove')).toBeTruthy();
    expect(plain('Sam, Parent').props.accessibilityActions).toEqual([{ name: 'remove', label: 'Remove' }]);
  });
  it('puts no Remove button on a row that opens something, which has its delete inside', async () => {
    await render(<GroupRow title="Vitamin D" onPress={() => {}} onRemove={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Remove Vitamin D' })).toBeNull();
  });
});

describe('ListRow at the largest text sizes', () => {
  afterEach(() => { mockFontScale = 1; });
  it('puts the value under its label, so neither breaks mid-word', async () => {
    mockFontScale = 2;
    await render(<ListRow label="Weight" value="4.2 kg" onPress={() => {}} />);
    const row = screen.getByTestId('list-row-stacked');
    expect(styleOf(row)).toMatchObject({ flexDirection: 'column', alignItems: 'flex-start' });
    expect(styleOf(screen.getByText('4.2 kg'))).toMatchObject({ textAlign: 'left' });
  });
  it('keeps the value on the right at usual sizes', async () => {
    await render(<ListRow label="Weight" value="4.2 kg" onPress={() => {}} />);
    expect(screen.queryByTestId('list-row-stacked')).toBeNull();
    expect(styleOf(screen.getByText('4.2 kg'))).toMatchObject({ textAlign: 'right' });
  });
});

describe('ListRow with a long label', () => {
  it('gives a value that is a figure all the width it needs, and lets one of several words wrap', async () => {
    await render(<><ListRow label="Asleep" value="14h 37m" detail="Night 10h 34m, 4 naps, 4h 3m" /><ListRow label="Units" value="Metric, ml and kg" /></>);
    expect(styleOf(screen.getByText('14h 37m')).flexShrink).toBe(0);
    expect(styleOf(screen.getByText('Metric, ml and kg')).flexShrink).toBe(1);
  });

  // A label of two lines took the whole row, and its value was laid out with no width.
  it.each([undefined, 'As the file does not say'])('leaves room for the value beside a label of two lines (detail: %s)', async (detail) => {
    const label = 'Entries with no amount, as the file does not say how much';
    await render(<ListRow label={label} value="1" detail={detail} />);
    const words = screen.getByText(label);
    expect(styleOf(detail ? words.parent! : words)).toMatchObject({ maxWidth: '75%' });
  });
  it('lets the label give way to a control', async () => {
    await render(<ListRow label="Weight"><Button label="Change" onPress={() => {}} /></ListRow>);
    expect(styleOf(screen.getByText('Weight'))).toMatchObject({ flexShrink: 1 });
  });
});
