# Card grid

Cards a person chooses, orders and sizes, like widgets on a phone's home screen. Chuckleberry's Today and Trowel's week are both built on it. Use it for a screen's opening figures when people want different ones; a screen everyone reads the same way keeps plain `Block`s.

| Need | Part |
|---|---|
| The rules for a layout: read, move, resize, add, remove, pack | `@jcatterall/charlie/grid`, plain functions with no React Native, so a web app or a data layer can use them |
| One card, half or full width | `BlockCard` |
| The grid, with editing | `BlockGrid` |
| The bar under the cards while editing: cards to add, and Done | `EditBar` |
| A week of bars on a full-width card | `MiniBars` (see [Figures and charts](figures-and-charts.md)) |

The grid needs `react-native-sortables` 1.10 or later (and because the package's main entry exports the grid, any app on 0.3.0 needs it installed), with `react-native-gesture-handler` and `react-native-reanimated`, and the app wrapped in `GestureRoot` (or its own `GestureHandlerRootView`). The rules subpath needs none of them.

## The layout

A layout is a list of `{ id, size }`, where `size` is `'half'` or `'full'`, kept on the device as JSON. Each device keeps its own: a phone and a tablet often want different cards.

```ts
import { addCard, packCards, parseCards } from '@jcatterall/charlie/grid'

const cards = parseCards(localStorage.getItem(KEY), CARD_IDS, DEFAULT_CARDS)
save(packCards(addCard(cards, 'rain', 'full')))
```

- **`parseCards(text, known, fallback)`** reads a saved layout, dropping ids the app no longer has and repeats; anything unreadable gives the fallback.
- **`packCards`** moves a half card up beside a half card left alone on its row, so the grid has no hole. Pack on every write.
- **`moveCard`, `orderCards`, `resizeCard`, `removeCard`, `addCard(cards, id, size, at?)`, `hiddenCards`** do what they say, and return a new list.
- **`dropIndex(rects, x, y)`** is where a dragged card lands, judged against where the other cards stood when the drag began, so cards moving to make room never move the target. A web grid uses it with `getBoundingClientRect`.

## BlockCard

A `Block` at the grid's one height (`CARD_H`, 104), so the cards on a row line up. A half card is a title, a figure and one line; a full card adds up to three `facts` on the right, or anything in `wide`, such as `MiniBars`. The figure and its line each shrink to fit one line at usual text sizes; at the largest they wrap and the card grows, so nothing is cut off.

```tsx
<BlockCard size="half" title="Rain" area="water" value="14 mm" detail="Most on Thursday"
  label="Rain: 14 mm, most on Thursday" onPress={openWeather} />
```

## BlockGrid and EditBar

```tsx
const [editing, setEditing] = useState(false)

<BlockGrid
  ref={grid}
  editing={editing}
  onEdit={() => setEditing(true)}
  onLift={haptics.tap}
  onMove={move} onOrder={order} onResize={resize} onRemove={remove}
  items={cards.map((c) => ({ key: c.id, size: c.size, label: TITLES[c.id], children: <Card id={c.id} /> }))}
/>
{editing ? <EditBar add={hidden.map((id) => ({ key: id, label: TITLES[id] }))} onAdd={add} onDone={() => setEditing(false)} /> : null}
```

- **Editing starts two ways**: an Edit button on the header's right, hidden while editing, and a long press on any card.
- **While editing, the screen holds only the cards**, a quiet "Reset cards" under them, and the `EditBar` docked at the foot. A list's Done beside the bar's Done would be tapped by mistake.
- **A card is dragged to a new place**; its top-left badge removes it and its bottom-right badge switches its width. A card that only makes sense at one width passes `resizable: false`.
- **Leaving the tab ends editing** (`useFocusEffect`).
- **Each card reads as one sentence** (`label`), with a hint when a tap opens something.

**Do** keep each card to one figure and one line, and give a new card the width it says most at. **Don't** put a list, a control or a second figure in a card; that belongs on the screen the card opens.
