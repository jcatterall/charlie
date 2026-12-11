# Card grid

Cards a person chooses, orders and sizes, like widgets on a phone's home screen. Chuckleberry's Today and Trowel's week are both built on it. Use it for a screen's opening figures when people want different ones; a screen everyone reads the same way keeps plain `Block`s.

| Need | Part |
|---|---|
| The rules for a layout: read, move, resize, add, remove, pack | `@jcatterall/charlie/grid`, plain functions with no React Native, so a web app or a data layer can use them |
| One card, half or full width | `BlockCard` |
| The grid, with editing | `BlockGrid` |
| The bar under the cards while editing: cards to add, and Done | `EditBar` |
| The root view that lets cards be dragged | `GestureRoot` |
| A week of bars on a full-width card | `MiniBars` (see [Figures and charts](figures-and-charts.md#minibars)) |

`BlockGrid` and `EditBar` need `react-native-sortables` 1.10 or later, `react-native-gesture-handler` and `react-native-reanimated`. Because the package's main entry exports the grid, any app on 0.3.0 needs `react-native-sortables` installed, even one that never draws a grid. The app must also sit inside a `GestureHandlerRootView`, or charlie's `GestureRoot`, which is the same view filling the screen. The rules subpath, `@jcatterall/charlie/grid`, needs none of them.

```tsx
export default function App() {
  return <GestureRoot><ThemeProvider theme={theme}>…</ThemeProvider></GestureRoot>;
}
```

## The layout

A layout is a list of `{ id, size }`, where `size` is `'half'` or `'full'`, kept on the device as JSON. Each device keeps its own: a phone and a tablet often want different cards.

```ts
import { addCard, packCards, parseCards } from '@jcatterall/charlie/grid'

const CARD_IDS = ['rain', 'frost', 'sown', 'tasks'] as const
type CardId = (typeof CARD_IDS)[number]
const isCard = (id: string): id is CardId => (CARD_IDS as readonly string[]).includes(id)

const cards = parseCards(localStorage.getItem(KEY), isCard, DEFAULT_CARDS)
save(packCards(addCard(cards, 'rain', 'full')))
```

`BlockGrid` draws the cards in the order it is given and does not pack them, so run `packCards` on every write. Then no half-width card sits alone on a row while another half-width card waits further down.

### The rules

Every function returns a new list and never changes the one it was given. When nothing changes (`moveCard` to the same place, or `addCard` of a card already there) it returns the list it was given.

| Function | What it does |
|---|---|
| `parseCards(text: string \| null \| undefined, known: (id: string) => id is Id, fallback: GridCard<Id>[]): GridCard<Id>[]` | Reads a saved layout. Drops ids that `known` rejects (cards the app has retired) and repeats; a size that is not `'full'` becomes `'half'`. Missing, broken or non-list JSON gives `fallback`. |
| `packCards<T extends { size: CardSize }>(cards: T[]): T[]` | Pairs each half-width card with the next half-width card, pulled up past any full-width ones, so only an odd half-width card at the end has a gap beside it. |
| `moveCard<T>(cards: T[], from: number, to: number): T[]` | Moves the card at `from` to `to`, with `to` kept within the list. A `from` outside the list changes nothing. For the screen reader's Move earlier and Move later. |
| `orderCards<T extends GridCard>(cards: T[], ids: readonly string[]): T[]` | Puts the cards in the order of `ids`, as a drag ends. A card missing from `ids` goes to the end, keeping its order. |
| `resizeCard<T extends GridCard>(cards: T[], id: T['id']): T[]` | Switches one card between half and full width. |
| `removeCard<T extends GridCard>(cards: T[], id: T['id']): T[]` | Takes one card out. |
| `addCard<T extends GridCard>(cards: T[], id: T['id'], size: CardSize = 'half', at?: number): T[]` | Adds a card at the end, or at `at` (kept within the list), such as the place `BlockGrid`'s `indexAt` gives for a card dropped there. A card already in the list is not added twice. |
| `hiddenCards<Id>(all: readonly Id[], cards: readonly GridCard<Id>[]): Id[]` | The ids in `all` that are not in the layout, in `all`'s order: what an `EditBar` offers to add. |
| `resizeTarget(size: CardSize, dx: number, gridWidth: number): CardSize` | The size a card snaps to when its resize handle is dragged `dx` points sideways. A half-width card grows to full when dragged more than a quarter of `gridWidth` either way. A full-width card shrinks when dragged more than a quarter to the left. Less snaps back. |
| `dropIndex(cards: ((CardRect & { size: CardSize }) \| null)[], x: number, y: number): number` | The place in the list for a card dropped at the point `x, y`, in reading order: after every card that ends above the point. On the row under the point, it goes after a half-width card when the point is right of that card's middle, and after a full-width card when the point is below its middle. `null` entries are skipped. A web grid uses it with `getBoundingClientRect`. |
| `rowPartners(items: readonly { size: CardSize }[]): Map<number, number>` | Which cards share a row: each pair of half-width cards side by side, by their place in the list, mapped both ways. |

**Types:** `CardSize` is `'half' | 'full'`. `GridCard<Id>` is `{ id: Id; size: CardSize }`. `CardRect` is `{ x, y, w, h }`, a card's place on screen.

## BlockCard

A `Block` at least the grid's one height, `CARD_H` (104 points), so the cards on a row line up. A half-width card is a title, a figure and one line. A full-width card adds up to three `facts` down its right side, or anything in `wide`, such as `MiniBars`; then the corner shape is left out to give them room.

<!-- example: block-card -->

```tsx
<BlockCard size="half" title="Rain" area="water" value="14 mm" detail="Most on Thursday"
  label="Rain: 14 mm, most on Thursday" onPress={openWeather} hint="Opens the weather" />

<BlockCard size="half" title="Timer" area="feed" value="12 min" outlined
  label="Timer: running, 12 minutes" onPress={openTimer}
  action={{ label: 'Stop', strong: true, onPress: stop, accessibilityLabel: 'Stop timer' }} />
```

At usual text sizes the figure and its line each stay on one line and shrink to fit (down to 70%), so a long one neither makes the card taller nor is cut off. At the largest text sizes they wrap, and the card grows. On a row of two in a `BlockGrid`, the shorter card is drawn at the height of the taller.

The card is one screen-reader stop read by `label`, which is the `title` alone when left out. Put the figure in `label` ("Rain: 14 mm, most on Thursday"), or a screen reader will not hear it. A long press waits 350 ms, the grid's lift time.

The `action` pill is drawn 30 points high so it costs the title row no height, and its tap area is 48 points. `BlockCard` does not offer the pill or its long press as screen-reader actions, and inside a card with `onPress` VoiceOver cannot reach the pill on its own. Make sure the screen the card opens can do the same job.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `size` | `CardSize` | required | `'half'` or `'full'` width. |
| `title` | `string` | required | The card's name, in its first row beside the area's shape. |
| `area` | `Area` | required | The area whose block colour and shape the card takes. |
| `value` | `ReactNode` | required | The main figure. A string is drawn as a heading that fits one line; anything else is drawn as given. |
| `detail` | `string` | none | One muted line under the figure, which also fits one line. |
| `facts` | `{ label: string; value: string }[]` | none | Up to three compact figures down the right side. Full width only. |
| `wide` | `ReactNode` | none | What a full-width card draws on its right in place of `facts`, such as `MiniBars`. Full width only. |
| `action` | `CardAction` | none | A small button at the end of the title row, for a one-tap job that needs no sheet, such as stopping a timer. |
| `shape` | `Shape` | the area's own | A picture beside the title and large in the corner. `'dot'` draws a dot beside the title and leaves the corner empty. |
| `onPress` | `() => void` | none | Opens what the card stands for. |
| `hint` | `string` | none | What a tap does, such as "Logs a nappy", read after the label. |
| `onLongPress` | `() => void` | none | A long press, which on a grid starts editing. Inside a `BlockGrid` the grid's own long press does this already. |
| `outlined` | `boolean` | none | An ink outline, so a state such as a running timer is not shown by colour alone. |
| `label` | `string` | `title` | What a screen reader says for the card. Include the figure. |

**Types:** `CardAction` is `{ label, onPress, strong?, accessibilityLabel?, icon? }`. `strong` fills the pill in the primary colour, for the job that ends a running timer. `icon` is an `IconName` drawn in place of the word, for a half-width card where the word would leave the title too little room; give `accessibilityLabel` with it. `CARD_H` is exported for a card of your own that must match.

## BlockGrid and EditBar

`BlockGrid` lays the cards out two half-width cards to a row, and lets a person drag, resize and remove them. `EditBar` docks at the foot of the screen while they edit, with the cards that can be added and Done.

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

The screen keeps the layout; the grid only draws it and reports changes. What the grid does:

- **A long press on any card picks it up and starts editing.** After 350 ms the card lifts, `onEdit` is called if the grid was not already editing, and `onLift` is called for a haptic tap. While editing, a 150 ms hold picks a card up.
- **A lifted card follows the finger.** The others slide aside as it passes, a dashed outline shows where it will land, and inside a charlie `Screen` the page scrolls when it nears the top or bottom. When it is let go, `onOrder` gets the new order of keys, but only if the order changed.
- **While editing, each card's own content takes no taps.** A dashed outline goes round each card, a remove badge sits on its top-left corner and a resize badge on its bottom-right. A tap on the resize badge switches the width. Dragging it sideways shows an outline of the size it will snap to (see `resizeTarget`), and letting go switches it. The badges are drawn 28 points across, with 48-point tap areas.
- **Every change can be made without dragging.** While editing, each card is one screen-reader stop ("Rain, half width") with the actions Move earlier, Move later, Make full width or Make half width, and Remove. The first card has no Move earlier, and the last no Move later. When not editing, each card is read as its own content.
- **A card carried in from the edit bar gets a gap.** As `EditBar`'s `onHover` passes the point to the grid's `hover`, a dashed gap opens where the card would land, and the other cards move aside. `indexAt(x, y)` then gives the place to add it. The gap stays until the new card arrives in `items`, or for 1.5 seconds if it never does.
- **Two half-width cards on a row are drawn at the height of the taller**, and follow it when it changes.

What the screen does, as Chuckleberry's Today does it:

1. Put an Edit button on the header's right, hidden while editing, so editing does not depend on a long press.
2. While editing, show only the cards, a quiet "Reset cards" under them, and the `EditBar` in `Screen`'s `dock`. A list's Done beside the bar's Done would be tapped by mistake.
3. End editing when the person leaves the tab, for example with your router's focus effect.

**Reduce Motion.** charlie gives the grid no still version of its own. The card under the finger moves with it, because the person is moving it. The other cards sliding aside, the lift and the drop are animated by `react-native-sortables` with Reanimated, which by default skips an animation to its end when the phone's Reduce Motion is on, so the cards jump to their new places. The resize outline, the gap and a carried pill appear and move with no animation of their own.

### Props

**BlockGrid**

| Prop | Type | Default | Use |
|---|---|---|---|
| `items` | `GridItem[]` | required | The cards in order: each one's `key`, `size`, `label` (its name, read while editing and in the badges' labels), `children` (the card, usually a `BlockCard`), and `resizable`. |
| `editing` | `boolean` | required | Whether the cards are being edited: badges and outlines show and the cards' own taps are off. |
| `onEdit` | `() => void` | required | Called when a long press picks a card up while not editing. Set `editing` to true. |
| `onMove` | `(from: number, to: number) => void` | required | Moves one card by one place, for the screen reader's Move earlier and Move later. |
| `onOrder` | `(keys: string[]) => void` | required | The order of the keys after a drag, called only when it changed. |
| `onResize` | `(key: string) => void` | required | Switches a card between half and full width. |
| `onRemove` | `(key: string) => void` | required | Removes a card. |
| `onLift` | `() => void` | none | Called as a card is picked up, each time it changes place, and each time a carried card's gap moves, for a haptic tap. |
| `ref` | `Ref<GridHandle>` | none | Gives `hover` and `indexAt`, for placing a card carried in from the `EditBar`. |

**EditBar**

| Prop | Type | Default | Use |
|---|---|---|---|
| `add` | `{ key: string; label: string; size?: CardSize; preview?: () => ReactNode }[]` | required | The cards that can be added, each as a pill with a plus. The pills wrap onto more rows, so all are in view. With none, the bar is only Done, at the right. `preview` draws the card itself, at `size`, to be carried in place of the pill. |
| `onAdd` | `(key: string) => void` | required | A tap on a pill. Add the card at the end. |
| `onDone` | `() => void` | required | Done: end editing. |
| `onDrop` | `(key: string, x: number, y: number) => void` | none | Turns on carrying: a pill pulled up out of the bar (more than 40 points) and let go over the page gives the point on screen. Less than that puts it back. Only an upward pull starts it, so a sideways slip does not. |
| `onHover` | `(key: string, at: { x: number; y: number } \| null) => void` | none | Where a carried pill is, once it is far enough out to be placed, and `null` while it is in the bar or put back. Pass it to `BlockGrid`'s `hover`. |
| `doneLabel` | `string` | `'Done'` | The Done button's word. |
| `addLabel` | `(label: string) => string` | `` (label) => `Add ${label} card` `` | What a screen reader says for a pill. |

Each pill is 40 points high with a 48-point tap area. A screen reader adds a card with a tap; the carried copy is hidden from it.

**GestureRoot**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The whole app. Wrap it once, at the root. |

**Types:** `GridItem` is `{ key, size, label, children, resizable? }`. `resizable: false` is a card that only makes sense at one width: it has no resize badge or resize action, and can still be removed. `GridHandle` is `{ indexAt(x, y): Promise<number>; hover(at: { x, y, size } | null): void }`.

**Do** keep each card to one figure and one line, and give a new card the width it says most at. **Don't** put a list, a control or a second figure in a card; that belongs on the screen the card opens.
