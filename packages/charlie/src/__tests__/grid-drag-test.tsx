import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState, type ReactElement } from 'react';
import { Text } from 'react-native';

import { BlockGrid, GestureRoot } from '../components/grid';
import { packCards, type CardSize } from '../grid';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

// No finger can drag under jest. This stand-in keeps the dropped order itself and takes a new one only when the keys of its children
// change, as `createItemsStore` in react-native-sortables does. `mockDrop` drops the cards in an order. Its `order` is
// the library's own, which gives back what it was given when the dragged card ends at the place it was lifted from.
let mockDrop: (keys: string[], backInPlace?: boolean) => void = () => {};
const mockDrawn: string[] = [];
jest.mock('react-native-sortables', () => {
  const React = require('react');
  const { View } = require('react-native');
  function Flex({ children, onDragEnd }: { children: ReactElement[]; onDragEnd: (e: { order: (data: string[]) => string[]; indexToKey: string[] }) => void }) {
    const given = children.map((c) => String(c.key));
    const [order, setOrder] = React.useState(given);
    React.useEffect(() => setOrder(given), [given.join()]); // eslint-disable-line react-hooks/exhaustive-deps
    mockDrop = (keys, backInPlace) => {
      setOrder(keys);
      onDragEnd({ indexToKey: keys.map((k) => React.Children.toArray(children)[given.indexOf(k)].key), order: (data) => (backInPlace ? data : keys.map((k) => data[given.indexOf(k)]!)) });
    };
    if (mockDrawn.at(-1) !== order.join()) mockDrawn.push(order.join());
    return React.createElement(View, null, order.map((k: string) => children.find((c) => c.key === k)));
  }
  return { __esModule: true, default: { Flex } };
});

type Card = { id: string; size: CardSize };
const cards: Card[] = [{ id: 'rain', size: 'half' }, { id: 'frost', size: 'half' }, { id: 'tasks', size: 'full' }, { id: 'sown', size: 'full' }];

/** A page that packs and saves its cards a moment after a drop. */
function Page({ save }: { save: (next: Card[]) => Promise<Card[]> }) {
  const [saved, setSaved] = useState(cards);
  return (
    <GestureRoot>
      <BlockGrid editing items={saved.map((c) => ({ key: c.id, size: c.size, label: c.id, children: <Text>{c.id}</Text> }))}
        onEdit={() => {}} onMove={() => {}} onResize={() => {}} onRemove={() => {}}
        onOrder={(keys) => { save(packCards(keys.map((k) => saved.find((c) => c.id === k)!))).then(setSaved, () => {}); }} />
    </GestureRoot>
  );
}

const shown = () => screen.getAllByTestId(/^grid-card-/).map((c) => c.props.testID.replace('grid-card-', ''));
const later = (next: Card[]) => new Promise<Card[]>((done) => setTimeout(() => done(next), 50));
const drop = (...keys: string[]) => act(async () => mockDrop(keys));
const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

async function open(save = later) {
  await render(<Page save={save} />);
  await fireEvent(screen.getByTestId('grid-card-rain').parent!.parent!, 'layout', { nativeEvent: { layout: { width: 370, height: 104 } } });
  mockDrawn.length = 0;
}

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

describe('the cards after a drop', () => {
  it.each([
    ['below a full-width card', ['rain', 'tasks', 'frost', 'sown']],
    ['at the end', ['rain', 'tasks', 'sown', 'frost']],
  ])('a half-width card dropped %s goes straight back beside its partner, every time, as the saved order still is', async (_where, order) => {
    await open();
    for (let i = 0; i < 2; i++) {
      await drop(...order);
      expect(shown()).toEqual(['rain', 'frost', 'tasks', 'sown']);
      await wait(5000);
      expect(shown()).toEqual(['rain', 'frost', 'tasks', 'sown']);
    }
  });

  it('a drop that is saved as it is stays where it was put while it saves, with no step back', async () => {
    await open();
    await drop('tasks', 'rain', 'frost', 'sown');
    await wait(5000);
    expect(mockDrawn).toEqual(['tasks,rain,frost,sown']);
    expect(shown()).toEqual(['tasks', 'rain', 'frost', 'sown']);
  });

  it('a card that ends where it was lifted from, with others moved on the way, is saved as the cards are drawn', async () => {
    const save = jest.fn(later);
    await open(save);
    await act(async () => mockDrop(['frost', 'rain', 'tasks', 'sown'], true));
    await wait(5000);
    expect(save.mock.calls.map(([next]) => next.map((c) => c.id))).toEqual([['frost', 'rain', 'tasks', 'sown']]);
    expect(shown()).toEqual(['frost', 'rain', 'tasks', 'sown']);
  });

  it('a drop that could not be saved goes back to the saved order', async () => {
    await open(() => Promise.reject(new Error('The disk is full')));
    await drop('tasks', 'rain', 'frost', 'sown');
    await wait(5000);
    expect(shown()).toEqual(['rain', 'frost', 'tasks', 'sown']);
  });
});
