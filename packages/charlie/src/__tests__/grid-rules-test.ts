import { addCard, hiddenCards, moveCard, orderCards, packCards, parseCards, removeCard, resizeCard, resizeTarget, type GridCard } from '../grid';
import { halfWidth } from '../components/halfWidth';

type Id = 'a' | 'b' | 'c';
const known = (id: string): id is Id => ['a', 'b', 'c'].includes(id);
const fallback: GridCard<Id>[] = [{ id: 'a', size: 'half' }];

describe('a saved grid', () => {
  it('reads a saved layout, dropping unknown and repeated cards, and falls back when it is missing or broken', () => {
    expect(parseCards(JSON.stringify([{ id: 'b', size: 'full' }, { id: 'x' }, { id: 'b' }, { id: 'c', size: 'odd' }]), known, fallback))
      .toEqual([{ id: 'b', size: 'full' }, { id: 'c', size: 'half' }]);
    expect(parseCards(null, known, fallback)).toBe(fallback);
    expect(parseCards('{nope', known, fallback)).toBe(fallback);
  });

  it('moves, orders, resizes, removes and adds cards without changing the list it was given', () => {
    const cards: GridCard<Id>[] = [{ id: 'a', size: 'half' }, { id: 'b', size: 'half' }];
    expect(moveCard(cards, 0, 1).map((c) => c.id)).toEqual(['b', 'a']);
    expect(orderCards(cards, ['b', 'a']).map((c) => c.id)).toEqual(['b', 'a']);
    expect(resizeCard(cards, 'b')[1]).toEqual({ id: 'b', size: 'full' });
    expect(removeCard(cards, 'a')).toEqual([{ id: 'b', size: 'half' }]);
    expect(addCard(cards, 'c', 'full', 0)[0]).toEqual({ id: 'c', size: 'full' });
    expect(addCard(cards, 'a')).toBe(cards);
    expect(cards.map((c) => c.id)).toEqual(['a', 'b']);
    expect(hiddenCards(['a', 'b', 'c'] as const, cards)).toEqual(['c']);
  });

  it('pairs half-width cards past a full-width one, and snaps a resize only past a quarter of the grid', () => {
    expect(packCards([{ size: 'half' as const, k: 1 }, { size: 'full' as const, k: 2 }, { size: 'half' as const, k: 3 }]).map((c) => c.k)).toEqual([1, 3, 2]);
    expect(resizeTarget('half', 60, 360)).toBe('half');
    expect(resizeTarget('half', 100, 360)).toBe('full');
    expect(resizeTarget('full', -100, 360)).toBe('half');
  });
});

describe('halfWidth', () => {
  // A phone draws whole pixels, so a width in points is rounded to them, and two cards rounded up no longer fit beside each other.
  it.each([1, 1.5, 2, 2.625, 3, 3.375, 3.5])('lets two half cards and their gap fit in a row, at %s pixels to a point', (ratio) => {
    for (let row = Math.round(250 * ratio); row < Math.round(450 * ratio); row++) {
      const drawn = Math.round(halfWidth(row / ratio, 12, ratio) * ratio) / ratio;
      expect(drawn * 2 + 12).toBeLessThanOrEqual(row / ratio + 0.001);
      expect(drawn * 2 + 12).toBeGreaterThan(row / ratio - 3 / ratio);
    }
  });
});
