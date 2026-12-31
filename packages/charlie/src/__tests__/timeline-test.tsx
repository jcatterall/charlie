import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { WeekStrip } from '../components/days';
import { Avatar, AvatarStack, CanList, initials, PeopleCard } from '../components/people';
import { Button, Text } from '../components/primitives';
import { Timeline, TimelineItem, TimelineNow } from '../components/Timeline';
import { defaultTheme } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

const color = defaultTheme.palettes.light;

describe('Timeline', () => {
  it('sets the time and the node level with the title, whose line height all three share', async () => {
    const window = ReactNative.Dimensions.get('window');
    ReactNative.Dimensions.set({ window: { ...window, fontScale: 1 } });
    await render(<Timeline><TimelineItem time="08:00" title="Watered basil" /><TimelineItem time="10:30" title="Prune roses" kind="upcoming" /></Timeline>);
    const { lineHeight } = defaultTheme.type.bodyStrong;
    expect(styleOf(screen.getByText('08:00'))).toMatchObject({ lineHeight });
    const unseen = screen.getAllByText(' ', { includeHiddenElements: true, normalizer: (t) => t });
    expect(unseen).toHaveLength(2);
    expect(styleOf(unseen[0]!)).toMatchObject({ lineHeight, opacity: 0 });
    await act(async () => ReactNative.Dimensions.set({ window }));
  });
  it('reads each row as one sentence, and a tappable row is a button at least 48 points tall', async () => {
    const onPress = jest.fn();
    await render(
      <Timeline>
        <TimelineItem time="08:00" title="Watered basil" subtitle="250 ml" note="Looking better" area="milk" onPress={onPress} />
        <TimelineItem time="10:30" title="Prune roses" kind="upcoming" />
      </Timeline>,
    );
    const row = screen.getByRole('button', { name: 'Watered basil, 250 ml, Looking better'.replace(/^/, '08:00, ') });
    expect(tapHeight(row)).toBeGreaterThanOrEqual(TOUCH);
    await fireEvent.press(row);
    expect(onPress).toHaveBeenCalled();
    expect(screen.getByLabelText('10:30, Prune roses')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '10:30, Prune roses' })).toBeNull();
    expect(screen.getByText('“Looking better”')).toBeTruthy();
  });
  it('shows done, upcoming and overdue by the node\'s shape, in the area\'s colour', async () => {
    await render(
      <Timeline>
        <TimelineItem title="Fed" area="pea" />
        <TimelineItem title="Repot" kind="overdue" area="pea" subtitle="Was due 08:00" />
        <TimelineItem title="Sow" kind="upcoming" area="pea" />
      </Timeline>,
    );
    expect(styleOf(screen.getByTestId('node-done'))).toMatchObject({ backgroundColor: color.peaMark });
    expect(styleOf(screen.getByTestId('node-overdue'))).toMatchObject({ borderColor: color.peaMark });
    expect(styleOf(screen.getByTestId('node-upcoming'))).toMatchObject({ borderColor: color.peaMark, backgroundColor: color.bg });
    // Overdue is said as a plain fact in ink, never in a warning colour.
    expect(styleOf(screen.getByText('Was due 08:00'))).toMatchObject({ color: color.ink });
  });
  it('draws no rail for an item alone in its list, and joins the rest', async () => {
    const { rerender } = await render(<Timeline><TimelineItem title="Only" /></Timeline>);
    expect(screen.queryByTestId('timeline-rail')).toBeNull();
    await rerender(<Timeline><TimelineItem title="One" /><TimelineItem title="Two" /></Timeline>);
    expect(screen.getAllByTestId('timeline-rail')).toHaveLength(2);
  });
  it('keeps an action reachable apart from its row, and marks now in the accent colour with its word', async () => {
    const done = jest.fn();
    await render(
      <Timeline>
        <TimelineItem title="Watered" />
        <TimelineNow />
        <TimelineItem title="Feed tomatoes" kind="upcoming" action={<Button label="Done" kind="ok" size="sm" onPress={done} />} />
      </Timeline>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(done).toHaveBeenCalled();
    expect(screen.getByLabelText('Now')).toBeTruthy();
    expect(styleOf(screen.getByTestId('timeline-now-line', { includeHiddenElements: true }))).toMatchObject({ backgroundColor: color.accent });
  });
  it('moves the time onto its own line at large text sizes', async () => {
    const big = jest.spyOn(ReactNative, 'useWindowDimensions').mockReturnValue({ width: 390, height: 844, scale: 3, fontScale: 2 });
    await render(<Timeline><TimelineItem time="Mon 7 Dec" title="Sow peas" wideTime /></Timeline>);
    big.mockRestore();
    const time = screen.getByText('Mon 7 Dec', { includeHiddenElements: true });
    const title = screen.getByText('Sow peas', { includeHiddenElements: true });
    expect(time.parent).toBe(title.parent);
  });
});

describe('Avatar and AvatarStack', () => {
  it('shows initials and is read as the name', async () => {
    expect(initials('ada okoro')).toBe('AO');
    expect(initials('  Ben ')).toBe('B');
    await render(<Avatar name="Ada Okoro" area="pea" />);
    const avatar = screen.getByRole('image', { name: 'Ada Okoro' });
    expect(styleOf(avatar)).toMatchObject({ backgroundColor: color.pea, minWidth: 40, minHeight: 40 });
    expect(styleOf(avatar).height).toBeUndefined();
    expect(screen.getByText('AO', { includeHiddenElements: true })).toBeTruthy();
  });
  it('a stack counts the people past its limit and names them in one sentence', async () => {
    const people = ['Ada', 'Ben', 'Cleo', 'Dev', 'Eli'].map((name) => ({ name }));
    await render(<><AvatarStack people={people} named /><AvatarStack people={people.slice(0, 2)} /></>);
    expect(screen.getByRole('image', { name: 'Ada, Ben, Cleo and 2 more' })).toBeTruthy();
    expect(screen.getByText('+2', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText('Ada, Ben, Cleo and 2 more', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByRole('image', { name: 'Ada and Ben' })).toBeTruthy();
  });
  it('a picture takes the place of the initials and keeps to the round patch', async () => {
    await render(<Avatar name="Ada" picture={<Text>face</Text>} size={56} />);
    expect(screen.getByText('face', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByText('A', { includeHiddenElements: true })).toBeNull();
    expect(styleOf(screen.getByRole('image', { name: 'Ada' }))).toMatchObject({ width: 56, height: 56, overflow: 'hidden' });
  });
});

describe('PeopleCard', () => {
  it('is only read without a way to change who is here', async () => {
    await render(<PeopleCard people={[{ key: '1', name: 'Ada', line: 'Owner' }, { key: '2', name: 'Ben' }]} />);
    expect(screen.getByLabelText('Ada, Owner')).toBeTruthy();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
  it('opens a person, and has a dashed circle to add another', async () => {
    const [onPress, onAdd] = [jest.fn(), jest.fn()];
    await render(<PeopleCard people={[{ key: '1', name: 'Ada', onPress }]} onAdd={onAdd} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Ada' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Invite' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
  it('draws somebody not here yet as an empty circle, with what to do about it under the faces', async () => {
    await render(<PeopleCard people={[{ key: '1', name: 'Ben', line: 'Asked on Monday', waiting: true }]}><Text>Ask again</Text></PeopleCard>);
    expect(screen.getByLabelText('Ben, Asked on Monday')).toBeTruthy();
    expect(screen.queryByTestId('avatar-Ben', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByText('Ask again')).toBeTruthy();
  });
});

describe('CanList', () => {
  it('says in words what the tick and the cross show', async () => {
    await render(<CanList items={[{ can: true, text: 'Water the plants' }, { can: false, text: 'Move them' }]} />);
    expect(screen.getByLabelText('Can: Water the plants')).toBeTruthy();
    expect(screen.getByLabelText('Cannot: Move them')).toBeTruthy();
  });
});

describe('WeekStrip', () => {
  const days = [
    { key: '6', weekday: 'Sun', day: '6', label: 'Sunday 6 December' },
    { key: '7', weekday: 'Mon', day: '7', label: 'Monday 7 December, today, 2 due', today: true, marked: true },
    { key: '8', weekday: 'Tue', day: '8', label: 'Tuesday 8 December' },
  ];
  it('is a row of tabs at least 48 points tall, the chosen one selected, filled and bolder', async () => {
    const onChange = jest.fn();
    await render(<WeekStrip days={days} value="6" onChange={onChange} />);
    const chosen = screen.getByRole('tab', { name: 'Sunday 6 December', selected: true });
    expect(tapHeight(chosen)).toBeGreaterThanOrEqual(TOUCH);
    expect(styleOf(screen.getByTestId('day-6'))).toMatchObject({ backgroundColor: color.primary });
    await fireEvent.press(screen.getByRole('tab', { name: 'Monday 7 December, today, 2 due' }));
    expect(onChange).toHaveBeenCalledWith('7');
  });
  it('outlines today and dots a marked day, with the meaning in its label', async () => {
    await render(<WeekStrip days={days} value="6" onChange={() => {}} />);
    expect(styleOf(screen.getByTestId('day-7'))).toMatchObject({ borderColor: color.accent, backgroundColor: 'transparent' });
    expect(screen.getByTestId('day-7-dot')).toBeTruthy();
    expect(screen.queryByTestId('day-8-dot')).toBeNull();
  });
});
