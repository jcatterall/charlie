# Card grid

The card grid lets a person choose, order and size the cards on a home page, like widgets on a phone's home screen.

Use it for a screen's opening figures when different people want different ones. For example, one gardener wants rain and frost first, and another wants tasks due. A screen that everyone reads the same way keeps plain `Block`s.

| Need | Part |
|---|---|
| The rules for a layout: read, move, resize, add, remove, pack | `@jcatterall/charlie/grid`: plain functions with no React Native, so a web app or a data layer can use them too |
| One card, half or full width | `BlockCard` |
| A card that is a short list | `ListCard` |
| The grid, with editing | `BlockGrid` |
| The bar under the cards while editing, with cards to add and Done | `EditBar` |
| The root view that lets cards be dragged | `GestureRoot` |
| A week of bars on a full-width card | `MiniBars` (see [Figures and charts](figures-and-charts.md#minibars)) |

## What to install

`BlockGrid` and `EditBar` need `react-native-sortables` 1.10 or later, `react-native-gesture-handler` and `react-native-reanimated`.

- **Every app on 0.3.0 or later needs `react-native-sortables`**, even one that never draws a grid, because the package's main entry exports the grid.
- **The app must sit inside a `GestureHandlerRootView`**, or charlie's `GestureRoot`, which is the same view filling the screen.
- **The rules subpath, `@jcatterall/charlie/grid`, needs none of these.**

```tsx
export default function App() {
  return <GestureRoot><ThemeProvider theme={theme}>…</ThemeProvider></GestureRoot>;
}
```

## The layout

A layout is a list of `{ id, size }`, where `size` is `'half'` or `'full'`. Keep it on the device as JSON. Each device keeps its own, because a phone and a tablet often want different cards.

```ts
import { addCard, packCards, parseCards } from '@jcatterall/charlie/grid'

const CARD_IDS = ['rain', 'frost', 'sown', 'tasks'] as const
type CardId = (typeof CARD_IDS)[number]
const isCard = (id: string): id is CardId => (CARD_IDS as readonly string[]).includes(id)

const cards = parseCards(localStorage.getItem(KEY), isCard, DEFAULT_CARDS)
save(packCards(addCard(cards, 'rain', 'full')))
```

`BlockGrid` draws the cards in the order it is given and does not pack them. So run `packCards` on every write. Then no half-width card sits alone on a row while another half-width card waits further down.

### The rules

Every function returns a new list and never changes the one it was given. When nothing changes, such as `moveCard` to the same place or `addCard` of a card already there, it returns the list it was given.

| Function | What it does |
|---|---|
| `parseCards(text: string \| null \| undefined, known: (id: string) => id is Id, fallback: GridCard<Id>[]): GridCard<Id>[]` | Reads a saved layout. Drops repeats, and ids that `known` rejects, such as cards the app has retired. A size that is not `'full'` becomes `'half'`. Missing, broken or non-list JSON gives `fallback`. |
| `packCards<T extends { size: CardSize }>(cards: T[]): T[]` | Pairs each half-width card with the next half-width card, pulled up past any full-width ones. Only an odd half-width card at the end has a gap beside it. |
| `moveCard<T>(cards: T[], from: number, to: number): T[]` | Moves the card at `from` to `to`, with `to` kept within the list. A `from` outside the list changes nothing. Used for the screen reader's Move earlier and Move later. |
| `orderCards<T extends GridCard>(cards: T[], ids: readonly string[]): T[]` | Puts the cards in the order of `ids`, as when a drag ends. A card missing from `ids` goes to the end, keeping its order. |
| `resizeCard<T extends GridCard>(cards: T[], id: T['id']): T[]` | Switches one card between half and full width. |
| `removeCard<T extends GridCard>(cards: T[], id: T['id']): T[]` | Takes one card out. |
| `addCard<T extends GridCard>(cards: T[], id: T['id'], size: CardSize = 'half', at?: number): T[]` | Adds a card at the end, or at `at` (kept within the list), such as the place `BlockGrid`'s `indexAt` gives for a card dropped there. A card already in the list is not added twice. |
| `hiddenCards<Id extends string>(all: readonly Id[], cards: readonly GridCard<Id>[]): Id[]` | The ids in `all` that are not in the layout, in `all`'s order. These are what an `EditBar` offers to add. |
| `resizeTarget(size: CardSize, dx: number, gridWidth: number): CardSize` | The size a card snaps to when its resize handle is dragged `dx` points sideways. A half-width card grows to full when dragged more than a quarter of `gridWidth` either way. A full-width card shrinks when dragged more than a quarter to the left. Less snaps back. |
| `dropIndex(cards: ((CardRect & { size: CardSize }) \| null)[], x: number, y: number): number` | The place in the list for a card dropped at the point `x, y`, in reading order: after every card that ends above the point. On the row under the point, it goes after a half-width card when the point is right of that card's middle, and after a full-width card when the point is below its middle. `null` entries are skipped. A web grid uses it with `getBoundingClientRect`. |
| `rowPartners(items: readonly { size: CardSize }[]): Map<number, number>` | Which cards share a row: each pair of half-width cards side by side, by their place in the list, mapped both ways. |

**Types:** `CardSize` is `'half' | 'full'`. `GridCard<Id>` is `{ id: Id; size: CardSize }`. `CardRect` is `{ x, y, w, h }`, a card's place on screen.

## BlockCard

A `BlockCard` is a `Block` at least the grid's one card height, `CARD_H` (104 points), so the cards on a row line up.

- **A half-width card** holds a title, a figure and one line.
- **A full-width card** can add up to three `facts` down its right side, or anything in `wide`, such as `MiniBars`. The corner shape is then left out to give them room.

<!-- example: block-card -->

```tsx
<BlockCard size="half" title="Rain" area="water" value="14 mm" detail="Most on Thursday"
  label="Rain: 14 mm, most on Thursday" onPress={openWeather} hint="Opens the weather" />

<BlockCard size="half" title="Timer" area="harvest" value="12 min" outlined
  label="Timer: running, 12 minutes" onPress={openTimer}
  action={{ label: 'Stop', strong: true, onPress: stopTimer, accessibilityLabel: 'Stop timer' }} />
```

At usual text sizes, the figure and its line each stay on one line and shrink to fit, down to 70%. So a long one neither makes the card taller nor is cut off. At the largest text sizes they wrap, and the card grows. On a row of two in a `BlockGrid`, the shorter card is drawn at the height of the taller.

The card is one screen-reader stop, read by `label`. When `label` is left out, it is the `title` alone, so put the figure in `label` ("Rain: 14 mm, most on Thursday") or a screen reader will not hear it. A long press waits 350 ms, the grid's lift time.

The `action` pill is drawn 30 points high, so it adds no height to the title row, and its tap area is 48 points. Inside a card with `onPress`, VoiceOver cannot reach the pill on its own, so the card offers it as an action too. When one pill takes another's place, such as Stop after Start, it ignores taps for 0.4 seconds, so a double tap does not undo itself.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `size` | `CardSize` | required | `'half'` or `'full'` width. |
| `title` | `string` | required | The card's name, in its first row beside the area's shape. |
| `area` | `Area` | required | The area whose block colour and shape the card uses. |
| `value` | `ReactNode` | required | The main figure. A string is drawn as a heading that fits one line; anything else is drawn as given. |
| `detail` | `string` | none | One muted line under the figure, which also fits one line. |
| `facts` | `{ label: string; value: string }[]` | none | Up to three compact figures down the right side. Full width only. |
| `wide` | `ReactNode` | none | What a full-width card draws on its right in place of `facts`, such as `MiniBars`. Full width only. |
| `action` | `CardAction` | none | A small button at the end of the title row, for a one-tap job that needs no sheet, such as stopping a timer. |
| `shape` | `Shape` | the area's own | The shape beside the title and large in the corner. `'dot'` draws a dot beside the title and leaves the corner empty. |
| `onPress` | `() => void` | none | Opens what the card stands for. |
| `hint` | `string` | none | What a tap does, such as "Opens the weather", read after the label. |
| `onLongPress` | `() => void` | starts editing on a `BlockGrid` | What a long press does. |
| `longPressLabel` | `string` | none | Offers the long press to a screen reader as an action, in a word or two: "Edit". |
| `outlined` | `boolean` | none | Adds an ink outline, so a state such as a running timer is not shown by colour alone. |
| `label` | `string` | `title` | What a screen reader says for the card. Include the figure. |

**Types:** `CardAction` is `{ label, onPress, strong?, accessibilityLabel?, icon? }`.

- **`strong`** fills the pill in the primary colour, for the job that ends a running timer.
- **`icon`** is an `IconName` drawn in place of the word, for a half-width card where the word would leave the title too little room. Give `accessibilityLabel` with it.
- **`CARD_H`** is exported, for a card of your own that must match.

## ListCard

A white card for the one or two cards on a grid that are a short list, such as today's tasks. At full width it has a title, one link and its rows, and grows to fit them. At half width it is a figure and a line, and the whole card is the link. With `onCollapse`, a tap on the full card's title folds it to that figure and line.

<!-- example: list-card -->

```tsx
<ListCard size={size} title="Tasks" link={{ label: 'All', spoken: "All of this week's tasks", onPress: openTasks }}
  value="3 left" detail="Next: feed the tomatoes" editing={editing}>
  <GroupRow title="Feed the tomatoes" area="feed" onPress={openTomatoes} />
  <GroupRow title="Water the basil" area="water" onPress={openBasil} />
</ListCard>
```

| Prop | Type | Default | Use |
|---|---|---|---|
| `size` | `'half' \| 'full'` | required | Its width on the grid. |
| `title` | `string` | required | What the list is. |
| `icon` | `IconName` | none | A picture before the title, such as the one of the page its link opens. |
| `link` | `{ label: string; spoken?: string; onPress: () => void }` | required | Opens the whole list. `spoken` says where it goes when its word alone does not. |
| `value` | `ReactNode` | required | The figure of the half card, and of a collapsed one. |
| `detail` | `string` | none | The line under the figure. |
| `label` | `string` | title, value and detail | Read aloud for the half card, for a `value` that is not words. |
| `collapsed` | `boolean` | `false` | Whether the full card is folded to its title, figure and line. |
| `onCollapse` | `(collapsed: boolean) => void` | none | Lets a tap on the full card's title fold and open it. Save what it gives you and pass it back as `collapsed`. |
| `editing` | `boolean` | none | While the grid is edited, nothing on the card can be pressed. |
| `onLongPress` | `() => void` | the grid's editing | What a long press does. |
| `longPressLabel` | `string` | none | Offers the long press to a screen reader as an action. |
| `minHeight` | `number` | `CARD_H` (104) | For a grid of cards of your own at another height. |
| `children` | `ReactNode` | none | The full card's rows, each under a thin line. Give each a `key`. |

Holding a `TimelineItem`, `ListRow` or `GroupRow` in the card starts editing, as holding the card does. Give a pressable row of your own the same: `<Pressable onPress={open} {...useCardHold()}>`. Without it, a finger held still on the row opens the row.

## BlockGrid and EditBar

`BlockGrid` lays out the cards, two half-width cards to a row, and lets a person drag, resize and remove them. `EditBar` sits at the bottom of the screen while they edit, with the cards that can be added and a Done button.

<!-- example: block-grid -->

```tsx
const grid = useRef<GridHandle>(null)
const [editing, setEditing] = useState(false)
const hidden = hiddenCards(CARD_IDS, cards)

<Screen
  dock={editing ? (
    <EditBar
      add={hidden.map((id) => ({ key: id, label: TITLES[id], size: SIZES[id] }))}
      onAdd={(id) => save(packCards(addCard(cards, id as CardId, SIZES[id])))}
      onHover={(id, at) => grid.current?.hover(at && { ...at, size: SIZES[id] })}
      onDrop={async (id, x, y) => save(packCards(addCard(cards, id as CardId, SIZES[id], await grid.current!.indexAt(x, y))))}
      onDone={() => setEditing(false)} />
  ) : undefined}>
  <BlockGrid
    ref={grid}
    editing={editing}
    onEdit={() => setEditing(true)}
    onLift={haptics.tap}
    onMove={(from, to) => save(packCards(moveCard(cards, from, to)))}
    onOrder={(keys) => save(packCards(orderCards(cards, keys)))}
    onResize={(key) => save(packCards(resizeCard(cards, key as CardId)))}
    onRemove={(key) => save(removeCard(cards, key as CardId))}
    items={cards.map((c) => ({ key: c.id, size: c.size, label: TITLES[c.id], children: <Card id={c.id} size={c.size} /> }))} />
</Screen>
```

The screen keeps the layout. The grid only draws it and reports changes. Here is what the grid does:

- **A long press on any card picks it up and starts editing.** After 350 ms the card lifts. `onEdit` is called if the grid was not already editing, and `onLift` is called for a haptic tap. While editing, a 150 ms hold picks a card up.
- **A lifted card follows the finger, by the point it was picked up at.** Nothing moves until the finger does. The other cards slide aside as it passes, and a dashed outline shows where it will land. Inside a charlie `Screen`, the page scrolls when the card nears the top or bottom. When it is let go, `onOrder` gets the new order of keys, but only if the order changed. The cards then slide to the order you save, or back to the old one if `packCards` gives that or nothing is saved within 1.5 seconds.
- **While editing, the cards' own content takes no taps.** A dashed outline goes round each card, with a remove badge on its top-left corner and a resize badge on its bottom-right. A tap on the resize badge switches the width. Dragging it sideways shows an outline of the size it will snap to (see `resizeTarget`), and letting go switches it. The badges are drawn 28 points across, with 48-point tap areas.
- **Every change can be made without dragging.** While editing, each card is one screen-reader stop ("Rain, half width"). Its actions are Move earlier, Move later, Make full width or Make half width, and Remove. The first card has no Move earlier, and the last has no Move later. When not editing, each card is read as its own content.
- **A card carried in from the edit bar gets a gap.** As `EditBar`'s `onHover` passes the point to the grid's `hover`, a dashed gap opens where the card would land, as tall as the card, and the other cards move aside. `indexAt(x, y)` then gives the place to add it. The gap stays until the new card arrives in `items`, or for 1.5 seconds if it never does.
- **A card added while editing comes into view.** Inside a charlie `Screen`, the page scrolls no further than it must for the card to be clear of the edit bar. A card already in sight moves nothing.
- **Two half-width cards on a row are drawn at the height of the taller**, and follow it when it changes.
- **At 1.6 times the usual text size**, every card takes a full row.

What the screen should do:

1. Put an Edit button on the right of the header, hidden while editing, so editing does not depend on a long press.
   A card of your own that is not a `BlockCard` needs an `onLongPress` that calls the same function as `onEdit`: a press held quite still reaches only the card.
2. While editing, show only the cards and the `EditBar` in `Screen`'s `dock`. Give the bar `onReset`, which puts the cards back as they first were. A second Done button beside the bar's Done would be tapped by mistake.
3. End editing when the person leaves the tab, for example with your router's focus effect.

### Reduce Motion

charlie gives the grid no still version of its own.

- **The card under the finger** moves with it, because the person is moving it.
- **The other cards sliding aside, the lift and the drop** are animated by `react-native-sortables` with Reanimated. By default, Reanimated skips an animation to its end when Reduce Motion is on, so the cards jump to their new places.
- **The resize outline, the gap and a carried pill** appear and move with no animation of their own.

### Props

**BlockGrid**

| Prop | Type | Default | Use |
|---|---|---|---|
| `items` | `GridItem[]` | required | The cards in order. Each has a `key`, a `size`, a `label` (its name, read while editing and in the badges' labels), `children` (the card, usually a `BlockCard`), `resizable` and `removable`. |
| `editing` | `boolean` | required | Whether the cards are being edited. Badges and outlines show, and the cards' own taps are off. |
| `onEdit` | `() => void` | required | Called when a long press picks a card up while not editing. Set `editing` to true here. |
| `onMove` | `(from: number, to: number) => void` | required | Moves one card by one place, for the screen reader's Move earlier and Move later. |
| `onOrder` | `(keys: string[]) => void` | required | The order of the keys after a drag. Called only when the order changed. |
| `onResize` | `(key: string) => void` | required | Switches a card between half and full width. |
| `onRemove` | `(key: string) => void` | required | Removes a card. |
| `onLift` | `() => void` | none | Called as a card is picked up, each time it changes place, and each time a carried card's gap moves. Use it for a haptic tap. |
| `cardHeight` | `number` | `CARD_H` (104) | How tall the gap for a carried card is when `hover` is given no height, for cards of your own at another height. |
| `ref` | `Ref<GridHandle>` | none | Gives `hover` and `indexAt`, for placing a card carried in from the `EditBar`. |

**EditBar**

| Prop | Type | Default | Use |
|---|---|---|---|
| `add` | `{ key: string; label: string; size?: CardSize; preview?: () => ReactNode }[]` | required | The cards that can be added, each shown as a pill with a plus. The pills wrap onto more rows, up to three and a half, and then scroll. Where they scroll, a pill is lifted by a short hold, because a swipe up moves the pills. With none, the bar shows only Done, on the right. `preview` draws the card itself, at `size`, to be carried in place of the pill. |
| `onAdd` | `(key: string) => void` | required | Called on a tap on a pill. Add the card at the end. |
| `onDone` | `() => void` | required | Called by Done. End editing here. |
| `onDrop` | `(key: string, x: number, y: number) => void` | none | Turns on carrying. A pill pulled up out of the bar by more than 40 points and let go over the page gives the point on screen. Less than that puts it back. Only an upward pull starts it, so a sideways slip does not. |
| `onHover` | `(key: string, at: { x: number; y: number; height?: number } \| null) => void` | none | Where a carried pill is, once it is far enough out to be placed, and `null` while it is in the bar or put back. `height` is that of the card `preview` draws. Pass it to `BlockGrid`'s `hover`. |
| `onReset` | `() => void` | none | Adds a quiet reset button. It and Done then have a row of their own under the pills. |
| `doneLabel` | `string` | `'Done'` | The word on the Done button. |
| `resetLabel` | `string` | `'Reset cards'` | The words on the reset button. |
| `addLabel` | `(label: string) => string` | `` (label) => `Add ${label} card` `` | What a screen reader says for a pill. |

Each pill is 40 points high with a 48-point tap area. A screen reader adds a card with a tap, and the carried copy is hidden from it.

**GestureRoot**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The whole app. Wrap it once, at the root. |

**Types:** `GridItem` is `{ key, size, label, children, resizable?, removable? }`. Set `resizable: false` for a card that only makes sense at one width. It has no resize badge or resize action, and can still be removed. Set `removable: false` for a card that is always there. `GridHandle` is `{ indexAt(x, y): Promise<number>; hover(at: { x, y, size, height? } | null): void }`.

**Do** keep each card to one figure and one line, and give a new card the width that shows it best. **Don't** put a control or a second figure in a card, or a list in any but a `ListCard`. Those belong on the screen the card opens.
