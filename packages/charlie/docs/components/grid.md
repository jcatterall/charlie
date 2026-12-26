# Card grid

Let a person choose, order and size the cards on a home page, like widgets on a phone's home screen.

## BlockGrid and EditBar

`BlockGrid` lays out the cards and lets a person drag, resize and remove them. `EditBar` sits at the bottom while they edit, with cards to add and Done. [Install three libraries](#what-to-install) first.

<!-- example: block-grid -->

```tsx
<BlockGrid
  editing={editing}
  onEdit={() => setEditing(true)}
  onMove={(from, to) =>
    save(packCards(moveCard(cards, from, to)))}
  onOrder={(keys) => save(packCards(orderCards(cards, keys)))}
  onResize={(key) =>
    save(packCards(resizeCard(cards, key as CardId)))}
  onRemove={(key) => save(removeCard(cards, key as CardId))}
  items={cards.map(({ id, size }) => ({
    key: id,
    size,
    label: TITLES[id],
    children: <HomeCard id={id} size={size} />,
  }))}
/>
```

### Props

**BlockGrid**

| Prop | Type | Default | Use |
|---|---|---|---|
| `items` | `GridItem[]` | required | The cards in order. Each has a `key`, a `size`, a `label` (its name, read while editing and in the badges' labels), `children` (the card, usually a `BlockCard`) and `resizable`. |
| `editing` | `boolean` | required | Whether the cards are being edited. Badges and outlines show, and the cards' own taps are off. |
| `onEdit` | `() => void` | required | Called when a long press picks a card up while not editing. Set `editing` to true here. |
| `onMove` | `(from: number, to: number) => void` | required | Moves one card by one place, for the screen reader's Move earlier and Move later. |
| `onOrder` | `(keys: string[]) => void` | required | The order of the keys after a drag. Called only when the order changed. |
| `onResize` | `(key: string) => void` | required | Switches a card between half and full width. |
| `onRemove` | `(key: string) => void` | required | Removes a card. |
| `onLift` | `() => void` | none | Called as a card is picked up or changes place, and as a carried card's gap moves. Use it for a haptic tap. |
| `ref` | `Ref<GridHandle>` | none | Gives `hover` and `indexAt`, for placing a card carried in from the `EditBar`. |

**EditBar**

| Prop | Type | Default | Use |
|---|---|---|---|
| `add` | `{ key: string; label: string; size?: CardSize; preview?: () => ReactNode }[]` | required | The cards that can be added, each shown as a pill with a plus. With none, the bar shows only Done. `preview` draws the card itself, at `size`, to be carried in place of the pill. |
| `onAdd` | `(key: string) => void` | required | Called on a tap on a pill. Add the card at the end. |
| `onDone` | `() => void` | required | Called by Done. End editing here. |
| `onDrop` | `(key: string, x: number, y: number) => void` | none | Turns on carrying. Called with the point on screen where a pill is let go, once it is pulled more than 40 points up out of the bar. |
| `onHover` | `(key: string, at: { x: number; y: number } \| null) => void` | none | Where a carried pill is, or `null` while it is in the bar. Pass it to `BlockGrid`'s `hover`. |
| `doneLabel` | `string` | `'Done'` | The word on the Done button. |
| `addLabel` | `(label: string) => string` | `` (label) => `Add ${label} card` `` | What a screen reader says for a pill. |

**GestureRoot**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The whole app. Wrap it once, at the root. |

**Types:** `GridItem` is `{ key, size, label, children, resizable? }`. Set `resizable: false` for a card that only makes sense at one width. `GridHandle` is `{ indexAt(x, y): Promise<number>; hover(at: { x, y, size } | null): void }`.

**Do**
- Use it when different people want different figures first.
- Keep each card to one figure and one line.
- Put an Edit button in the header, so editing does not depend on a long press.
- End editing when the person leaves the tab.

**Don't**
- Put a list, a control or a second figure in a card. Those belong on the screen the card opens.
- Add a second Done button beside the bar's.

### A whole screen

This one also lets a card be carried in from the bar:

```tsx
const grid = useRef<GridHandle>(null)
const [editing, setEditing] = useState(false)
const hidden = hiddenCards(CARD_IDS, cards)

const add = (id: CardId, at?: number) =>
  save(packCards(addCard(cards, id, SIZES[id], at)))

const bar = (
  <EditBar
    add={hidden.map((id) => ({
      key: id,
      label: TITLES[id],
      size: SIZES[id],
    }))}
    onAdd={(id) => add(id as CardId)}
    onHover={(id, at) =>
      grid.current?.hover(
        at && { ...at, size: SIZES[id as CardId] },
      )}
    onDrop={async (id, x, y) =>
      add(id as CardId, await grid.current!.indexAt(x, y))}
    onDone={() => setEditing(false)}
  />
)

return (
  <Screen dock={editing ? bar : undefined}>
    <BlockGrid
      ref={grid}
      editing={editing}
      onEdit={() => setEditing(true)}
      onLift={haptics.tap}
      onMove={(from, to) =>
        save(packCards(moveCard(cards, from, to)))}
      onOrder={(keys) =>
        save(packCards(orderCards(cards, keys)))}
      onResize={(key) =>
        save(packCards(resizeCard(cards, key as CardId)))}
      onRemove={(key) =>
        save(removeCard(cards, key as CardId))}
      items={cards.map(({ id, size }) => ({
        key: id,
        size,
        label: TITLES[id],
        children: <HomeCard id={id} size={size} />,
      }))}
    />
  </Screen>
)
```

### Good to know

- **Picking up**: a long press on any card lifts it and starts editing.
- **Dragging**: the other cards slide aside, and inside a `Screen` the page scrolls near its edges.
- **While editing**, a card's own content takes no taps. Tap its corner badges to remove or resize it, or drag the resize badge sideways.
- **Without dragging**: each card is one screen-reader stop while editing, with Move earlier, Move later, resize and Remove as actions.
- **Carrying a card in**: a gap shows where it will land. The gap closes after 1.5 seconds if the card never arrives in `items`.
- **Row height**: two half-width cards on a row are drawn at the height of the taller.
- **Reduce Motion**: a lifted card still follows the finger, and the others jump to their places.

## BlockCard

A `BlockCard` is a `Block` made for the grid, half or full width, in the colour and shape of its [area](../areas-and-shapes.md).

<!-- example: block-card -->

```tsx
<BlockCard
  size="half"
  area="water"
  title="Rain"
  value="14 mm"
  detail="Most on Thursday"
  label="Rain: 14 mm, most on Thursday"
  hint="Opens the weather"
  onPress={openWeather}
/>
<BlockCard
  size="half"
  area="harvest"
  title="Timer"
  value="12 min"
  outlined
  label="Timer: running, 12 minutes"
  onPress={openTimer}
  action={{
    label: 'Stop',
    strong: true,
    onPress: stopTimer,
    accessibilityLabel: 'Stop timer',
  }}
/>
```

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
| `onLongPress` | `() => void` | none | A long press, which on a grid starts editing. Inside a `BlockGrid`, the grid's own long press does this already. |
| `outlined` | `boolean` | none | Adds an ink outline, so a state such as a running timer is not shown by colour alone. |
| `label` | `string` | `title` | What a screen reader says for the card. Include the figure. |

**Types:** `CardAction` is `{ label, onPress, strong?, accessibilityLabel?, icon? }`. `strong` fills the pill in the primary colour. `icon` is an `IconName` drawn in place of the word; give `accessibilityLabel` with it.

**Do**
- Put the figure in `label`: "Rain: 14 mm, most on Thursday". Left out, a screen reader hears only the title.
- Make sure the screen a card opens can also do its `action`. VoiceOver cannot reach the pill inside a tappable card.

### Good to know

- **Height**: every card is at least `CARD_H` (104 points) high. Use it for a card of your own that must match.
- **Long figures** shrink to fit one line, down to 70%. At the largest text sizes they wrap and the card grows.
- **`facts` and `wide`** take the place of the corner shape.
- **The `action` pill** has a 48-point tap area.

## The layout

A layout is a list of `{ id, size }`, where `size` is `'half'` or `'full'`. Keep it on the device as JSON.

```ts
import {
  addCard,
  packCards,
  parseCards,
} from '@jcatterall/charlie/grid'

const CARD_IDS = ['rain', 'frost', 'sown', 'tasks'] as const
type CardId = (typeof CARD_IDS)[number]
const isCard = (id: string): id is CardId =>
  (CARD_IDS as readonly string[]).includes(id)

const saved = localStorage.getItem(KEY)
const cards = parseCards(saved, isCard, DEFAULT_CARDS)
save(packCards(addCard(cards, 'rain', 'full')))
```

Run `packCards` on every write. `BlockGrid` does not pack the cards, so without it a half-width card can sit alone on a row.

### The rules

No function changes the list you give it. `moveCard` and `addCard` return that same list when nothing changes.

| Function | What it does |
|---|---|
| `parseCards(text: string \| null \| undefined, known: (id: string) => id is Id, fallback: GridCard<Id>[]): GridCard<Id>[]` | Reads a saved layout. Drops repeats, and ids that `known` rejects, such as cards the app has retired. A size that is not `'full'` becomes `'half'`. Missing, broken or non-list JSON gives `fallback`. |
| `packCards<T extends { size: CardSize }>(cards: T[]): T[]` | Pairs each half-width card with the next half-width card, pulled up past any full-width ones. |
| `moveCard<T>(cards: T[], from: number, to: number): T[]` | Moves the card at `from` to `to`, with `to` kept within the list. A `from` outside the list changes nothing. |
| `orderCards<T extends GridCard>(cards: T[], ids: readonly string[]): T[]` | Puts the cards in the order of `ids`, as when a drag ends. A card missing from `ids` goes to the end, keeping its order. |
| `resizeCard<T extends GridCard>(cards: T[], id: T['id']): T[]` | Switches one card between half and full width. |
| `removeCard<T extends GridCard>(cards: T[], id: T['id']): T[]` | Takes one card out. |
| `addCard<T extends GridCard>(cards: T[], id: T['id'], size: CardSize = 'half', at?: number): T[]` | Adds a card at the end, or at `at` (kept within the list). A card already in the list is not added twice. |
| `hiddenCards<Id extends string>(all: readonly Id[], cards: readonly GridCard<Id>[]): Id[]` | The ids in `all` that are not in the layout, in `all`'s order. These are what an `EditBar` offers to add. |
| `resizeTarget(size: CardSize, dx: number, gridWidth: number): CardSize` | The size a card snaps to when its resize handle is dragged `dx` points sideways. It changes past a quarter of `gridWidth`: either way for a half-width card, to the left for a full-width one. |
| `dropIndex(cards: ((CardRect & { size: CardSize }) \| null)[], x: number, y: number): number` | The place in the list for a card dropped at the point `x, y`, in reading order. `null` entries are skipped. A web grid uses it with `getBoundingClientRect`. |
| `rowPartners(items: readonly { size: CardSize }[]): Map<number, number>` | Which cards share a row: each pair of half-width cards side by side, by their place in the list, mapped both ways. |

**Types:** `CardSize` is `'half' | 'full'`. `GridCard<Id>` is `{ id: Id; size: CardSize }`. `CardRect` is `{ x, y, w, h }`, a card's place on screen.

## What to install

`BlockGrid` and `EditBar` need `react-native-sortables` 1.10 or later, `react-native-gesture-handler` and `react-native-reanimated`.

- **Every app on 0.3.0 or later needs `react-native-sortables`**, even without a grid, because the main import includes it.
- **Wrap the app in `GestureRoot`**, or in your own `GestureHandlerRootView`.
- **`@jcatterall/charlie/grid`**, the layout functions alone, needs none of these.

```tsx
export default function App() {
  return (
    <GestureRoot>
      <ThemeProvider theme={theme}>…</ThemeProvider>
    </GestureRoot>
  );
}
```

## The parts

| Need | Part |
|---|---|
| The rules for a layout | `@jcatterall/charlie/grid`, which also works on the web |
| One card, half or full width | `BlockCard` |
| The grid, with editing | `BlockGrid` |
| The bar shown while editing | `EditBar` |
| The root view that lets cards be dragged | `GestureRoot` |
| A week of bars on a full-width card | [`MiniBars`](figures-and-charts.md#minibars) |
