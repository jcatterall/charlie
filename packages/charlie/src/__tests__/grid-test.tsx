import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { createRef } from 'react';
import { Dimensions, Text } from 'react-native';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { BlockCard, BlockGrid, CARD_H, EditBar, GestureRoot, type GridHandle } from '../components/grid';
import { DoubleTapShield } from '../components/DoubleTap';
import { dropIndex } from '../grid';
import { DOUBLE_TAP_MS } from '../components/taps';
import { defaultTheme } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

// Lifted with the grid from the app it was first written for, so every app holds it to the same behaviour.
// The drag library's worklets have no native runtime under jest.
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const color = defaultTheme.palettes.light;

// React Native's test setup starts the text size at 2, past where a card's lines wrap instead of shrinking.
const usualText = Dimensions.get('window');
beforeAll(() => Dimensions.set({ window: { ...usualText, fontScale: 1 }, screen: { ...usualText, fontScale: 1 } }));

describe('BlockCard', () => {
  it('shows its figure, its line and a one-tap pill, and outlines itself while a timer runs', async () => {
    const onPress = jest.fn();
    const onWake = jest.fn();
    await render(<BlockCard size="half" title="Sleep" area="lilac" value="1h 20m" detail="Asleep since 14:00" outlined
      onPress={onPress} action={{ label: 'Wake', accessibilityLabel: 'Wake up', strong: true, onPress: onWake }} />);
    expect(screen.getByText('1h 20m')).toBeTruthy();
    // The pill no longer takes the line's place, so the line still shows.
    expect(screen.getByText('Asleep since 14:00')).toBeTruthy();
    expect(styleOf(screen.getByLabelText('Sleep'))).toMatchObject({ backgroundColor: color.lilac, borderColor: color.ink, minHeight: 104 });
    // The area's shape twice: small in its strong colour beside the title, and large in the corner.
    const moons = screen.getAllByTestId('mark-moon');
    expect(moons).toHaveLength(2);
    expect(moons.map((m) => m.props.tintColor)).toContain(color.lilacMark);
    expect(styleOf(screen.getByLabelText('Wake up'))).toMatchObject({ backgroundColor: color.primary, minHeight: 30 });
    await fireEvent.press(screen.getByLabelText('Wake up'));
    expect(onWake).toHaveBeenCalled();
    expect(onPress).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('Sleep'));
    expect(onPress).toHaveBeenCalled();
  });

  it('draws a pill that is not strong in the plain card colour, which stands out from the block', async () => {
    await render(<BlockCard size="half" title="Sleep" area="lilac" value="Awake 41m"
      onPress={() => {}} action={{ label: 'Start', accessibilityLabel: 'Start sleep', onPress: () => {} }} />);
    expect(styleOf(screen.getByLabelText('Start sleep'))).toMatchObject({ backgroundColor: color.surface });
  });

  it('keeps its figure and its line on one line each, shrinking to fit, so long text never makes the card taller or is cut off', async () => {
    await render(<BlockCard size="half" title="Feed" area="milk" value="Not logged yet" detail="Breast, ended right" onPress={() => {}} />);
    for (const text of ['Not logged yet', 'Breast, ended right']) {
      expect(screen.getByText(text).props).toMatchObject({ numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.7 });
    }
    await render(<BlockCard size="full" title="Weight" area="pea" value="4.02 kg" facts={[{ label: 'Since last weighing', value: '+0.12 kg' }]} onPress={() => {}} />);
    expect(screen.getByText('Since last weighing').props).toMatchObject({ numberOfLines: 1, adjustsFontSizeToFit: true });
  });

  it('shows its figures only when full width, where there is room for them', async () => {
    const facts = [{ label: 'Wet today', value: '4' }, { label: 'Dirty today', value: '3' }];
    await render(<BlockCard size="full" title="Weeds" area="marmalade" value="1h ago" facts={facts} onPress={() => {}} />);
    expect(screen.getByLabelText('Wet today: 4')).toBeTruthy();
    // The figures take the corner, so only the small shape beside the title is drawn.
    expect(screen.getAllByTestId('mark-scallop')).toHaveLength(1);
    await render(<BlockCard size="half" title="Weeds" area="marmalade" value="1h ago" facts={facts} onPress={() => {}} />);
    expect(screen.queryByLabelText('Wet today: 4')).toBeNull();
  });
});

describe('BlockCard and the ways to reach its jobs', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('offers its pill and its long press to a screen reader, which cannot reach a button inside a button', async () => {
    const stop = jest.fn(), edit = jest.fn();
    await render(<BlockCard size="half" title="Rain" area="milk" value="14 mm" onPress={() => {}} onLongPress={edit} longPressLabel="Edit"
      action={{ label: 'Stop', accessibilityLabel: 'Stop timer', onPress: stop }} />);
    const card = screen.getByLabelText('Rain');
    expect(card.props.accessibilityActions.map((a: { label: string }) => a.label)).toEqual(['Stop timer', 'Edit']);
    for (const actionName of ['Stop timer', 'Edit']) await fireEvent(card, 'accessibilityAction', { nativeEvent: { actionName } });
    expect([stop, edit].map((f) => f.mock.calls.length)).toEqual([1, 1]);
  });

  it('ignores the second tap of a double tap on its pill when another has taken its place', async () => {
    const start = jest.fn(), stop = jest.fn();
    const card = (label: string, onPress: () => void) => <BlockCard size="half" title="Rain" area="milk" value="14 mm" onPress={() => {}} action={{ label, onPress }} />;
    const view = await render(card('Start', start));
    await fireEvent.press(screen.getByRole('button', { name: 'Start' }));
    await view.rerender(card('Stop', stop));
    await fireEvent.press(screen.getByRole('button', { name: 'Stop' }));
    expect([start, stop].map((f) => f.mock.calls.length)).toEqual([1, 0]);
    await act(async () => { jest.advanceTimersByTime(401); });
    await fireEvent.press(screen.getByRole('button', { name: 'Stop' }));
    expect(stop).toHaveBeenCalledTimes(1);
  });

  it('on a grid starts editing on a press held quite still, and does not open', async () => {
    const onEdit = jest.fn(), onLift = jest.fn(), open = jest.fn();
    const rain = { key: 'rain', size: 'half' as const, label: 'Rain', children: <BlockCard size="half" title="Rain" area="milk" value="14 mm" onPress={open} /> };
    await render(<GestureRoot><BlockGrid items={[rain]} editing={false} onEdit={onEdit} onLift={onLift} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} /></GestureRoot>);
    await fireEvent(screen.getByLabelText('Rain'), 'longPress');
    expect([onEdit, onLift, open].map((f) => f.mock.calls.length)).toEqual([1, 1, 0]);
  });
});

describe('BlockGrid', () => {
  const items = [
    { key: 'feed', size: 'half' as const, label: 'Feed', children: <Text>Feed card</Text> },
    { key: 'sleep', size: 'full' as const, label: 'Sleep', children: <Text>Sleep card</Text> },
  ];

  it('gives a card that only makes sense at one width no resize handle, and still lets it be removed', async () => {
    const fixed = [{ ...items[1]!, resizable: false }];
    await render(<GestureRoot><BlockGrid items={fixed} editing onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} /></GestureRoot>);
    expect(screen.queryByLabelText('Make Sleep half width')).toBeNull();
    expect(screen.getByLabelText('Remove Sleep')).toBeTruthy();
  });

  it('gives a card that is always there no way to remove it', async () => {
    await render(<GestureRoot><BlockGrid items={[{ ...items[1]!, removable: false }]} editing onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} /></GestureRoot>);
    expect(screen.queryByLabelText('Remove Sleep')).toBeNull();
    expect(screen.getByLabelText('Make Sleep half width')).toBeTruthy();
    expect(screen.getByTestId('grid-card-sleep').props.accessibilityActions.map((a: { label: string }) => a.label)).toEqual(['Make half width']);
  });

  it('draws the gap for a carried card as tall as the grid\'s own cards', async () => {
    const ref = createRef<GridHandle>();
    await render(<GestureRoot><BlockGrid ref={ref} cardHeight={122} items={items} editing onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} /></GestureRoot>);
    await act(async () => { await ref.current!.hover({ x: 10, y: 10, size: 'half' }); });
    expect(styleOf(screen.getByTestId('block-grid-gap'))).toMatchObject({ height: 122 });
  });

  it("draws the gap at the carried card's own height, and follows it as it is laid out", async () => {
    const ref = createRef<GridHandle>();
    const onLift = jest.fn();
    await render(<GestureRoot><BlockGrid ref={ref} items={items} editing onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} onLift={onLift} /></GestureRoot>);
    await act(async () => { await ref.current!.hover({ x: 10, y: 10, size: 'full' }); });
    expect(styleOf(screen.getByTestId('block-grid-gap'))).toMatchObject({ height: CARD_H });
    const lifts = onLift.mock.calls.length;
    await act(async () => { await ref.current!.hover({ x: 10, y: 12, size: 'full', height: 310 }); });
    expect(styleOf(screen.getByTestId('block-grid-gap'))).toMatchObject({ height: 310 });
    // It has not moved, so there is no haptic tap.
    expect(onLift).toHaveBeenCalledTimes(lifts);
  });

  it('sizes each card by its width, and shows no editing controls until editing', async () => {
    await render(<GestureRoot><BlockGrid items={items} editing={false} onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} /></GestureRoot>);
    expect(styleOf(screen.getByTestId('grid-card-feed'))).toMatchObject({ width: '48%' });
    expect(styleOf(screen.getByTestId('grid-card-sleep'))).toMatchObject({ width: '100%' });
    expect(screen.queryByLabelText('Remove Feed')).toBeNull();
  });

  it('gives every card a full row at 1.6 times the text size, where half a row is too narrow for a figure', async () => {
    Dimensions.set({ window: { ...usualText, fontScale: 1.6 }, screen: { ...usualText, fontScale: 1.6 } });
    await render(<GestureRoot><BlockGrid items={items} editing={false} onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} /></GestureRoot>);
    expect(styleOf(screen.getByTestId('grid-card-feed'))).toMatchObject({ width: '100%' });
    await act(async () => Dimensions.set({ window: { ...usualText, fontScale: 1 }, screen: { ...usualText, fontScale: 1 } }));
  });

  it('draws two half-width cards on a row at the height of the taller, and follows the taller when it changes', async () => {
    const pair = [
      { key: 'feed', size: 'half' as const, label: 'Feed', children: <Text>Feed card</Text> },
      { key: 'weeds', size: 'half' as const, label: 'Weeds', children: <Text>Weeds card</Text> },
      { key: 'sleep', size: 'full' as const, label: 'Sleep', children: <Text>Sleep card</Text> },
    ];
    await render(<GestureRoot><BlockGrid items={pair} editing={false} onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} /></GestureRoot>);
    const laidOut = (key: string, height: number) => fireEvent(screen.getByTestId(`grid-card-${key}`), 'layout', { nativeEvent: { layout: { height } } });
    const minHeight = (key: string) => styleOf(screen.getByTestId(`grid-card-${key}`)).minHeight;
    await laidOut('feed', 104);
    await laidOut('weeds', 160);
    await laidOut('sleep', 300);
    expect(minHeight('feed')).toBe(160);
    // The taller card is never held to a height, and a full-width card has no neighbour to match.
    expect(minHeight('weeds')).toBeUndefined();
    expect(minHeight('sleep')).toBeUndefined();
    // A stretched card reporting the stretched height is not its own height, so nothing changes.
    await laidOut('feed', 160);
    expect(minHeight('weeds')).toBeUndefined();
    // The taller card shrinks: both settle at the new taller height.
    await laidOut('weeds', 120);
    expect(minHeight('feed')).toBe(120);
    await laidOut('weeds', 90);
    expect(minHeight('feed')).toBeUndefined();
    expect(minHeight('weeds')).toBe(104);
  });

  it('while editing, removes and resizes from the corner buttons, and moves through the screen reader actions', async () => {
    const onMove = jest.fn();
    const onResize = jest.fn();
    const onRemove = jest.fn();
    await render(<GestureRoot><BlockGrid items={items} editing onEdit={() => {}} onMove={onMove} onOrder={() => {}} onResize={onResize} onRemove={onRemove} /></GestureRoot>);
    await fireEvent.press(screen.getByLabelText('Remove Feed'));
    expect(onRemove).toHaveBeenCalledWith('feed');
    await fireEvent.press(screen.getByLabelText('Make Sleep half width'));
    expect(onResize).toHaveBeenCalledWith('sleep');
    const sleep = screen.getByTestId('grid-card-sleep');
    expect(sleep.props.accessibilityActions.map((a: { label: string }) => a.label)).toEqual(['Move earlier', 'Make half width', 'Remove']);
    await fireEvent(sleep, 'accessibilityAction', { nativeEvent: { actionName: 'earlier' } });
    expect(onMove).toHaveBeenCalledWith(1, 0);
  });

  it('opens a gap for a card carried in from the edit bar, keeps it until the card arrives, and closes it when the card is put back', async () => {
    const ref = createRef<GridHandle>();
    const grid = (list: typeof items) => <GestureRoot><BlockGrid ref={ref} items={list} editing onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} /></GestureRoot>;
    const view = await render(grid(items));
    expect(screen.queryByTestId('block-grid-gap')).toBeNull();
    await act(async () => { await ref.current!.hover({ x: 10, y: 10, size: 'half' }); });
    expect(screen.getByTestId('block-grid-gap')).toBeTruthy();
    await act(async () => { ref.current!.hover(null); });
    expect(screen.queryByTestId('block-grid-gap')).toBeNull();

    await act(async () => { await ref.current!.hover({ x: 10, y: 10, size: 'half' }); });
    let at = -1;
    await act(async () => { at = await ref.current!.indexAt(10, 10); });
    expect(at).toBeGreaterThanOrEqual(0);
    // Dropped: the gap holds the card's place until the screen adds it.
    expect(screen.getByTestId('block-grid-gap')).toBeTruthy();
    await view.rerender(grid([...items, { key: 'weeds', size: 'half', label: 'Weeds', children: <Text>Weeds card</Text> }]));
    expect(screen.queryByTestId('block-grid-gap')).toBeNull();
  });
});

describe('EditBar', () => {
  it('holds off the second tap of a double tap on Done, where a toast has come down', async () => {
    const onDone = jest.fn();
    await render(<DoubleTapShield page="/" guarded={() => false}><EditBar add={[]} onAdd={() => {}} onDone={onDone} /></DoubleTapShield>);
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('page-shield', { includeHiddenElements: true })).toBeTruthy();
  });

  it('adds one card for a double tap, though the next one has taken its place, and that one a moment later', async () => {
    const onAdd = jest.fn();
    const bar = (...keys: string[]) => <EditBar add={keys.map((key) => ({ key, label: key }))} onAdd={onAdd} onDone={() => {}} />;
    const { rerender } = await render(bar('rain', 'wind'));
    await fireEvent.press(screen.getByRole('button', { name: 'Add rain card' }));
    await rerender(bar('wind'));
    await fireEvent.press(screen.getByRole('button', { name: 'Add wind card' }));
    expect(onAdd.mock.calls).toEqual([['rain']]);
    await act(() => new Promise((r) => { setTimeout(r, DOUBLE_TAP_MS); }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add wind card' }));
    expect(onAdd.mock.calls).toEqual([['rain'], ['wind']]);
  });

  const add = [{ key: 'rain', label: 'Rain' }];
  it('with a reset has it beside Done, on a row of their own under the cards to add', async () => {
    const onReset = jest.fn(), onDone = jest.fn();
    await render(<EditBar add={add} onAdd={() => {}} onDone={onDone} onReset={onReset} />);
    const foot = within(screen.getByTestId('edit-bar-foot'));
    expect(foot.getAllByRole('button').map((b) => b.props.accessibilityLabel)).toEqual(['Reset cards', 'Done']);
    expect(styleOf(screen.getByTestId('edit-bar')).flexDirection).toBeUndefined();
    for (const b of foot.getAllByRole('button')) expect(tapHeight(b)).toBeGreaterThanOrEqual(TOUCH);
    await fireEvent.press(foot.getByRole('button', { name: 'Reset cards' }));
    expect([onReset, onDone].map((f) => f.mock.calls.length)).toEqual([1, 0]);
  });
  it('without one keeps Done at the end of the cards\' own row', async () => {
    await render(<EditBar add={add} onAdd={() => {}} onDone={() => {}} />);
    expect(screen.queryByTestId('edit-bar-foot')).toBeNull();
    expect(styleOf(screen.getByTestId('edit-bar'))).toMatchObject({ flexDirection: 'row' });
    expect(screen.queryByRole('button', { name: 'Reset cards' })).toBeNull();
  });
});

describe('dropIndex', () => {
  // Two half-width cards on a row, then a full-width card under them.
  const cards = [
    { x: 16, y: 100, w: 179, h: 104, size: 'half' as const },
    { x: 207, y: 100, w: 179, h: 104, size: 'half' as const },
    { x: 16, y: 216, w: 370, h: 104, size: 'full' as const },
  ];

  it('places a card dropped on a row of two before, between or after them by which side of each it is on', () => {
    expect(dropIndex(cards, 40, 150)).toBe(0);
    expect(dropIndex(cards, 200, 150)).toBe(1);
    expect(dropIndex(cards, 350, 150)).toBe(2);
  });

  it('places a card dropped on a full row above it on its top half and below it on its bottom half, wherever across', () => {
    expect(dropIndex(cards, 350, 230)).toBe(2);
    expect(dropIndex(cards, 40, 300)).toBe(3);
  });

  it('places a card dropped above every card first and below every card last', () => {
    expect(dropIndex(cards, 200, 50)).toBe(0);
    expect(dropIndex(cards, 200, 600)).toBe(3);
  });
});

// Last in the file: once any grid has been measured, the width is kept for the grids drawn after it.
describe('BlockGrid drawn after another', () => {
  it('starts at the width the last grid was measured at, so its cards are in their places from the first frame', async () => {
    const card = (key: string) => ({ key, size: 'half' as const, label: key, children: <BlockCard size="half" title={key} area="milk" value="1" onPress={() => {}} /> });
    const grid = (keys: string[]) => <GestureRoot><BlockGrid items={keys.map(card)} editing={false} onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={() => {}} onRemove={() => {}} /></GestureRoot>;
    const first = await render(grid(['a', 'b']));
    expect(styleOf(screen.getByTestId('grid-card-a'))).toMatchObject({ width: '48%' });
    await fireEvent(screen.getByTestId('grid-card-a').parent!.parent!, 'layout', { nativeEvent: { layout: { width: 370, height: 104 } } });
    expect(styleOf(screen.getByTestId('grid-card-a'))).toMatchObject({ width: 179 });
    await first.unmount();

    await render(grid(['c', 'd']));
    expect(styleOf(screen.getByTestId('grid-card-c'))).toMatchObject({ width: 179 });
  });
});

describe('a finger on the grid', () => {
  const send = async (id: string, events: object[]) => {
    await act(async () => { fireGestureHandler(getByGestureTestId(id), events as never); });
  };
  it('draws the outline of the new size once as a resize handle passes the point, and resizes when let go', async () => {
    const onResize = jest.fn();
    const rain = { key: 'rain', size: 'half' as const, label: 'Rain', children: <Text>Rain card</Text> };
    await render(<GestureRoot><BlockGrid items={[rain]} editing onEdit={() => {}} onMove={() => {}} onOrder={() => {}} onResize={onResize} onRemove={() => {}} /></GestureRoot>);
    await fireEvent(screen.getByTestId('grid-card-rain').parent!.parent!, 'layout', { nativeEvent: { layout: { width: 370, height: 104 } } });
    const id = 'resize-Make Rain full width';
    await send(id, [{ state: State.BEGAN }, { state: State.ACTIVE, translationX: 20 }, { translationX: 40 }, { state: State.END, translationX: 40 }]);
    expect(onResize).not.toHaveBeenCalled();
    await send(id, [{ state: State.BEGAN }, { state: State.ACTIVE, translationX: 50 }, { translationX: 120 }, { translationX: 140 }, { state: State.END, translationX: 140 }]);
    expect(onResize).toHaveBeenCalledTimes(1);
    expect(onResize).toHaveBeenCalledWith('rain');
    expect(screen.queryByTestId('resize-preview-rain')).toBeNull();
  });
  it('carries a pill out of the bar, says where it is, and drops it there', async () => {
    const onDrop = jest.fn(), onHover = jest.fn(), onAdd = jest.fn();
    await render(<GestureRoot><EditBar add={[{ key: 'rain', label: 'Rain' }]} onAdd={onAdd} onDrop={onDrop} onHover={onHover} onDone={() => {}} /></GestureRoot>);
    const at = (up: number) => ({ translationX: 0, translationY: -up, absoluteX: 100, absoluteY: 700 - up });
    await send('add-Rain', [{ state: State.BEGAN, ...at(0) }, { state: State.ACTIVE, ...at(12) }, at(20), at(200), { state: State.END, ...at(200) }]);
    expect(onHover).toHaveBeenCalledWith('rain', { x: 100, y: 500 });
    expect(onDrop).toHaveBeenCalledWith('rain', 100, 500);
    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.queryByTestId('edit-bar-carried')).toBeNull();
  });
  describe('with a card drawn in place of its pill', () => {
    type Fire = Record<'onStart' | 'onUpdate', (e: object) => void>;
    // Called one by one, as the bar draws the card and lays it out between them.
    const fire = (label: string, on: keyof Fire, up: number) => act(async () => {
      (getByGestureTestId(`add-${label}`) as unknown as { handlers: Fire }).handlers[on]({ translationX: 0, translationY: -up, absoluteX: 100, absoluteY: 700 - up });
    });
    const carried = (id: string) => screen.getByTestId(id, { includeHiddenElements: true });
    const show = async () => {
      const onHover = jest.fn();
      const add = ['Rain', 'Tasks'].map((label) => ({ key: label, label, size: 'half' as const, preview: () => <Text>{label} card</Text> }));
      await render(<GestureRoot><EditBar add={add} onAdd={() => {}} onDrop={() => {}} onHover={onHover} onDone={() => {}} /></GestureRoot>);
      await fireEvent(screen.getByTestId('edit-bar'), 'layout', { nativeEvent: { layout: { width: 340 } } });
      return onHover;
    };

    it('says how tall that card is, and not the height of the one before', async () => {
      const onHover = await show();
      await fire('Rain', 'onStart', 12);
      await fireEvent(carried('edit-bar-carried-lift'), 'layout', { nativeEvent: { layout: { height: 310 } } });
      await fire('Rain', 'onUpdate', 200);
      expect(onHover).toHaveBeenLastCalledWith('Rain', { x: 100, y: 500, height: 310 });
      await fire('Tasks', 'onStart', 12);
      await fire('Tasks', 'onUpdate', 200);
      expect(onHover).toHaveBeenLastCalledWith('Tasks', { x: 100, y: 500, height: undefined });
    });

    it('gives no height for a half-width card at 1.6 times the text size, where it will stand wider than it is carried', async () => {
      const large = { ...usualText, fontScale: 1.6 }, usual = { ...usualText, fontScale: 1 };
      Dimensions.set({ window: large, screen: large });
      const onHover = await show();
      await fire('Rain', 'onStart', 12);
      await fireEvent(carried('edit-bar-carried-lift'), 'layout', { nativeEvent: { layout: { height: 310 } } });
      await fire('Rain', 'onUpdate', 200);
      expect(onHover).toHaveBeenLastCalledWith('Rain', { x: 100, y: 500, height: undefined });
      await act(async () => Dimensions.set({ window: usual, screen: usual }));
    });
  });
  it('puts a pill back when it is let go still in the bar, or the touch is taken away', async () => {
    const onDrop = jest.fn(), onHover = jest.fn();
    await render(<GestureRoot><EditBar add={[{ key: 'rain', label: 'Rain' }]} onAdd={() => {}} onDrop={onDrop} onHover={onHover} onDone={() => {}} /></GestureRoot>);
    const at = (up: number) => ({ translationX: 0, translationY: -up, absoluteX: 100, absoluteY: 700 - up });
    await send('add-Rain', [{ state: State.BEGAN, ...at(0) }, { state: State.ACTIVE, ...at(12) }, at(30), { state: State.END, ...at(30) }]);
    await send('add-Rain', [{ state: State.BEGAN, ...at(0) }, { state: State.ACTIVE, ...at(12) }, at(200), { state: State.CANCELLED, ...at(200) }]);
    expect(onDrop).not.toHaveBeenCalled();
    expect(onHover).toHaveBeenLastCalledWith('rain', null);
    expect(screen.queryByTestId('edit-bar-carried')).toBeNull();
  });

  describe('with more to add than fit above the cards', () => {
    const at = (up: number) => ({ translationX: 0, translationY: -up, absoluteX: 100, absoluteY: 700 - up });
    const pills = () => screen.getByTestId('edit-bar-scroll');
    const tall = (height: number) => fireEvent(pills(), 'contentSizeChange', 340, height);
    const pull = () => (getByGestureTestId('add-Rain') as unknown as { config: Record<string, number> }).config;
    const show = async () => {
      const onAdd = jest.fn(), onDrop = jest.fn();
      await render(<GestureRoot><EditBar add={[{ key: 'rain', label: 'Rain' }]} onAdd={onAdd} onDrop={onDrop} onDone={() => {}} /></GestureRoot>);
      return { onAdd, onDrop };
    };
    it('stops growing at three and a half rows, and scrolls', async () => {
      await show();
      expect(styleOf(pills()).maxHeight).toBe(164);
      await tall(520);
      expect(pills().props.scrollEnabled).toBe(true);
      await tall(136);
      expect(pills().props.scrollEnabled).toBe(false);
    });
    it('lifts a pill on a short hold there, as a swipe up scrolls, and by pulling it up where all of them fit', async () => {
      await show();
      expect(pull().activeOffsetYStart).toBe(-10);
      expect(pull().activateAfterLongPress).toBeUndefined();
      await tall(520);
      expect(pull().activateAfterLongPress).toBeGreaterThan(0);
      expect(pull().activeOffsetYStart).toBeUndefined();
    });
    it('still adds the card when a slow tap lifted its pill, and puts back one moved a little', async () => {
      const { onAdd, onDrop } = await show();
      await tall(520);
      await send('add-Rain', [{ state: State.BEGAN, ...at(0) }, { state: State.ACTIVE, ...at(0) }, at(20), { state: State.END, ...at(20) }]);
      expect(onAdd).not.toHaveBeenCalled();
      await send('add-Rain', [{ state: State.BEGAN, ...at(0) }, { state: State.ACTIVE, ...at(0) }, at(2), { state: State.END, ...at(2) }]);
      expect(onAdd).toHaveBeenCalledTimes(1);
      expect(onDrop).not.toHaveBeenCalled();
    });
  });
});
