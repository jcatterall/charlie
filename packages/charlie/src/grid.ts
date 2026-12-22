/**
 * The rules behind a grid of cards that each person chooses, orders and sizes on their own phone, like widgets on a phone's
 * home screen (`BlockGrid`, `EditBar`). First written for one app's home screen, and lifted here so every app shares
 * one set: a layout is a list of `{ id, size }`, kept on the device as JSON, and these functions change it. This file imports
 * nothing, so a web app or a shared package can use it through its own entry:
 *
 *   import { addCard, parseCards } from '@jcatterall/charlie/grid';
 */
export type CardSize = 'half' | 'full';

/** One card in a saved layout. */
export type GridCard<Id extends string = string> = { id: Id; size: CardSize };

/**
 * Reads a saved layout, dropping anything unknown or repeated. A missing or broken one gives the default. `known` says which
 * ids are still cards: a card an app has since retired is dropped rather than drawn empty.
 */
export function parseCards<Id extends string>(text: string | null | undefined, known: (id: string) => id is Id, fallback: GridCard<Id>[]): GridCard<Id>[] {
  if (!text) return fallback;
  try {
    const raw: unknown = JSON.parse(text);
    if (!Array.isArray(raw)) return fallback;
    const seen = new Set<string>();
    return raw.flatMap((c): GridCard<Id>[] => {
      const id = (c as GridCard)?.id;
      if (typeof id !== 'string' || !known(id) || seen.has(id)) return [];
      seen.add(id);
      return [{ id, size: (c as GridCard).size === 'full' ? 'full' : 'half' }];
    });
  } catch {
    return fallback;
  }
}

export function moveCard<T>(cards: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= cards.length) return cards;
  const next = [...cards];
  const [card] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, card!);
  return next;
}

/** Puts the cards in the order of `ids`, as a drag ends; a card missing from `ids` keeps its place at the end. */
export function orderCards<T extends GridCard>(cards: T[], ids: readonly string[]): T[] {
  const at = (id: string) => { const i = ids.indexOf(id); return i < 0 ? ids.length : i; };
  return [...cards].sort((a, b) => at(a.id) - at(b.id));
}

export function resizeCard<T extends GridCard>(cards: T[], id: T['id']): T[] {
  return cards.map((c) => (c.id === id ? { ...c, size: c.size === 'half' ? 'full' : 'half' } : c));
}

export function removeCard<T extends GridCard>(cards: T[], id: T['id']): T[] {
  return cards.filter((c) => c.id !== id);
}

/** Adds a card at the end, or at `at`, a place in the list such as `BlockGrid`'s `indexAt` gives for a card dropped there. */
export function addCard<T extends GridCard>(cards: T[], id: T['id'], size: CardSize = 'half', at?: number): T[] {
  if (cards.some((c) => c.id === id)) return cards;
  const next = [...cards];
  next.splice(at == null ? next.length : Math.max(0, Math.min(at, next.length)), 0, { id, size } as T);
  return next;
}

/** The cards an app offers that are not in the layout, in the app's own order: what an `EditBar` offers to add. */
export function hiddenCards<Id extends string>(all: readonly Id[], cards: readonly GridCard<Id>[]): Id[] {
  return all.filter((id) => !cards.some((c) => c.id === id));
}

/**
 * Lays cards out the way widgets snap into place: a full-width card takes a row of its own, and each half-width card is
 * paired with the next half-width card, pulled up past any full-width ones if need be, so no row has a gap beside a card
 * unless there is an odd half-width card left at the end. A card is never wider than one row.
 */
export function packCards<T extends { size: CardSize }>(cards: T[]): T[] {
  const rest = [...cards];
  const out: T[] = [];
  while (rest.length) {
    const card = rest.shift()!;
    out.push(card);
    if (card.size !== 'half') continue;
    const partner = rest.findIndex((c) => c.size === 'half');
    if (partner >= 0) out.push(...rest.splice(partner, 1));
  }
  return out;
}

/**
 * The size a card snaps to when its resize handle is dragged `dx` points sideways on a grid `gridWidth` wide. Dragging a
 * quarter of the grid either way grows a half-width card to a full row; dragging a full-width card's handle back in by
 * a quarter shrinks it. Anything less snaps back, so a small slip changes nothing.
 */
export function resizeTarget(size: CardSize, dx: number, gridWidth: number): CardSize {
  'worklet';
  const step = gridWidth / 4;
  if (size === 'half') return Math.abs(dx) > step ? 'full' : 'half';
  return dx < -step ? 'half' : 'full';
}

export type CardRect = { x: number; y: number; w: number; h: number };

/**
 * The place in the list a card dropped at a point should take, in reading order: after every card that ends above the point.
 * On the row under the point, a half-width card is before it when the point is right of that card's middle, and a full-width
 * card when the point is below its middle, so dropping on the top half of a full row puts the new card above it.
 */
export function dropIndex(cards: ((CardRect & { size: CardSize }) | null)[], x: number, y: number): number {
  return cards.filter((r) => r && (r.y + r.h < y || (r.y <= y && (r.size === 'full' ? r.y + r.h / 2 < y : r.x + r.w / 2 < x)))).length;
}

/** Which card shares a row with which: two half-width cards side by side, by their place in the list. */
export function rowPartners(items: readonly { size: CardSize }[]): Map<number, number> {
  const partners = new Map<number, number>();
  for (let i = 0; i < items.length - 1; i++) {
    if (items[i]!.size !== 'half' || items[i + 1]!.size !== 'half') continue;
    partners.set(i, i + 1).set(i + 1, i);
    i++;
  }
  return partners;
}
