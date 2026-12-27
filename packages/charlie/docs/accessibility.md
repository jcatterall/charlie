# Accessibility

See what the components already do, and the few things each screen must still do itself. Charlie aims at WCAG 2.2 level AA and at Apple's and Google's guidance.

## What is built in

| Rule | How charlie keeps it |
|---|---|
| Text reaches 4.5:1 contrast; shapes and chosen controls reach 3:1 | `checkThemeContrast(theme)` checks every pair a theme can produce, in light and dark |
| Touch targets are at least 48 points | Every control is 48 or larger, or uses `hitSlop` to reach 48. Tests check each one |
| Colour is never the only signal | Areas have shapes. A chosen chip changes its fill and its edge, from an outline to solid; on a sheet with an area its words turn bold too, inside an ink outline. A chosen tile is outlined and ticked. An outlined block marks a state |
| Every control has a role and a label | Buttons, tabs, radios, switches and alerts set `accessibilityRole` and their state |
| Only controls are buttons | A `ListRow`, `GroupRow`, `Block`, `IconLine` or `WarningBanner` with no `onPress` is one plain stop, read as a sentence ("Longest gap, 3 days, Tue to Fri"). It is never a button that a screen reader calls "dimmed" |
| A sheet holds the focus | While a sheet is open, the screens under it are hidden from screen readers (`UnderSheet`). Focus moves to the sheet's title once it has opened (`useSpokenTitle`) |
| A swipe always has another way | A `GroupRow`'s swipe to remove is also an action on the row, and a row that opens nothing shows a Remove button. Cards in a `BlockGrid` offer Move earlier, Move later, resize and Remove as actions. `Block actions` offers a block's inner button and long press |
| Titles are headings | `Header`, `SheetHeader`, `Section` and `EmptyState` set `accessibilityRole="header"` |
| Text grows with the phone's text size | `Text` never caps it. The one cap is a page `Header`'s title, which is already the largest text on the page and grows to twice its size at most. A `DayPicker`'s letters and the words on a `LineChart`'s scales also stop at twice, and a `MonthGrid`'s dates at 1.35 times; all say more aloud. An app may cap its own `timer` and `display` figures |
| Nothing is cut off with an ellipsis | Text wraps and containers grow. `oneLine` shrinks a short line rather than cutting it, and `useOneLine` lets it wrap at the largest text sizes, where side-by-side controls stack. The one exception is a [`NoteRow`](components/notes.md#noterow), a glimpse of a note: its two lines can end in an ellipsis, and a screen reader still hears them in full |
| Changes are announced | A toast is announced when it appears ("Entry saved. Undo available"), after whatever the screen reader is saying. `FormError` and `WarningBanner` are announced on both phones when they appear and when their words change. A stepper announces its new figure on each press. `announce(text)` and `useSayChange(text)` do the same for a control of your own |
| Time limits can be met | A toast stays at least 8 seconds, or longer if the phone's own setting asks (Android's "Time to take action"). With a screen reader on, a toast with a button stays until it is used, dismissed or replaced. A toast can be swiped away, and offers Dismiss to a screen reader and to VoiceOver's two-finger scrub |
| Motion can be turned off | Every animation has a complete still version (see [Motion](motion.md)) |
| Decorative pictures are hidden | `Mark`, `Icon` and `EmptyState`'s drawing are hidden from screen readers |
| Charts can be read without seeing them | Each `BarChart` bar and `LineChart` point is a button with its own sentence. `RangeBar` is one picture with one sentence. `SplitBar` reads out its rows. `FigureCard` is read as one sentence |
| Large text stacks rather than squeezes | At 1.6 times the usual size, `Header`, `Segmented`, `ListRow`, `Fact inline`, `TimelineItem`, `FigureCard` and other side-by-side layouts stack or wrap (`useStacked`, `useOneLine`) |
| Open and closed are announced | `Disclosure` says "expanded" or "collapsed" |

## What a screen must do

- **Give every tappable thing a label that makes sense on its own**: "50 ml more", not "+"; "Edit Basil", not "Edit".
- **Set `hint` where the result is not obvious**, such as a block's hint "Opens watering".
- **Say states in words too**: "Due 10:30", "Was due 08:00", never a red dot alone.
- **Let layouts grow.** Never fix a height around text. Check the largest text size.
- **Give a chart a spoken sentence for each bar**, and a list of the same figures nearby.
- **Keep the reading order the same as the visual order.** Put things in the tree in the order they appear on screen.

## Do and don't, in code

```tsx
// Do: a label that makes sense on its own, and a hint where
// the result is not obvious.
<IconButton icon="plus" label="Add plant" onPress={add} />
<Block
  area="water"
  onPress={open}
  label="Water, 2h ago"
  hint="Opens watering">
  …
</Block>

// Don't: a picture with no words, or a label that only makes
// sense with the screen around it.
<IconButton icon="plus" label="+" onPress={add} />
<GroupRow title="Basil" label="Edit" onPress={edit} />
```

```tsx
// Do: show a state with a shape and words.
<TimelineItem
  title="Repot the fern"
  subtitle="Was due 08:00"
  kind="overdue"
  area="sow"
/>
<Chip
  label="Indoor"
  selected={place === 'in'}
  onPress={() => setPlace('in')}
/>

// Don't: show it with colour alone.
<Text tone="danger">Repot the fern</Text>
```

```tsx
// Do: give a chart a sentence for each bar, and the same
// figures as a list.
<BarChart
  area="water"
  bars={days.map((d) => ({
    key: d.key,
    label: d.short,
    amount: d.count,
    detail: `${d.long}, ${d.count} waterings`,
  }))}
/>
<ListGroup>
  {days.map((d) => (
    <ListRow key={d.key} label={d.long} value={String(d.count)} />
  ))}
</ListGroup>

// Do: give a picture one sentence in its place.
<RangeBar
  label="Sun on the bed from 07:10 to 16:40"
  spans={spans}
/>
```

```tsx
// Do: let text wrap and rows grow.
<Text>{plant.notes}</Text>
// Don't: cut it off. An ellipsis hides the rest from everyone.
<Text numberOfLines={1}>{plant.notes}</Text>
```

## Checking a screen

Tests cannot see a label that is cut off or a button hidden under the keyboard. Before calling a screen done:

1. Run it on an iPhone simulator and an Android emulator.
2. Turn on VoiceOver and TalkBack, and move through every control. Each should make sense on its own.
3. Set the largest text size. Nothing is cut off, and everything can still be reached.
4. Turn on Reduce Motion. Everything that animates appears complete.
5. Check light and dark.
