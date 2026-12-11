# Accessibility

Charlie aims at WCAG 2.2 level AA and the accessibility guidance of Apple and Google. The components do most of it; these rules cover what a screen must still do.

## What is built in

| Rule | How charlie keeps it |
|---|---|
| Text reaches 4.5:1, shapes and chosen controls 3:1 | `checkThemeContrast(theme)` checks every pair a theme can produce, in light and dark |
| Touch targets are at least 48 points | Every control is 48 or larger, or uses `hitSlop` to reach 48; tests check each one |
| Colour is never the only signal | Areas have shapes; chosen chips and tiles are outlined and ticked; outlined blocks mark a state |
| Every control has a role and a label | Buttons, tabs, radios, switches and alerts set `accessibilityRole` and state |
| Only controls are buttons | A `ListRow`, `GroupRow`, `Block`, `IconLine` or `WarningBanner` with no `onPress` is one plain stop read as a sentence ("Longest gap, 3h, Tue, 00:53"), never a button a screen reader calls "dimmed" |
| A sheet holds the focus | While a sheet is open, the screens under it are hidden from screen readers (`UnderSheet`), and focus moves to the sheet's title once it has opened (`useSpokenTitle`) |
| Swipes have another way | A `GroupRow`'s swipe to remove is also an action on the row, and a row that opens nothing shows a Remove button; cards in a `BlockGrid` offer Move earlier, Move later, resize and Remove as actions; `Block actions` offers a block's inner button and long press |
| Titles are headings | `Header`, `SheetHeader`, `Section` and `EmptyState` set `accessibilityRole="header"` |
| Text scales with the phone's text size | `Text` never caps scaling; only the `timer` and `display` figures may be capped |
| Nothing is cut off with an ellipsis | Text wraps and containers grow; `oneLine` shrinks a short line instead of cutting it, and `useOneLine` lets it wrap at the largest text sizes, where side-by-side controls stack |
| Changes are announced | Toasts are announced when they appear ("Entry saved. Undo available"), queued after what the screen reader is saying, `FormError` is an alert announced on both phones, a stepper's press announces the new figure, `WarningBanner` is an alert. `announce(text)` and `useSayChange(text)` do the same for a control of your own |
| Time limits can be met | A toast stays at least 8 seconds, or longer if the phone's own setting asks (Android's "Time to take action"). With a screen reader on, a toast with a button stays until it is used, dismissed or replaced. A toast can be swiped away, and offers Dismiss to a screen reader and to VoiceOver's two-finger scrub |
| Motion can be turned off | Every animation has a complete still version (see [Motion](motion.md)) |
| Decorative pictures are hidden | `Mark`, `Icon` and `EmptyState`'s drawing are hidden from screen readers |
| Charts can be read without seeing them | Each `BarChart` bar is a button with its sentence; `RangeBar` is one picture with a sentence; `SplitBar` reads its rows; `FigureCard` is read as one sentence |
| Large text stacks rather than squeezes | At 1.6 times the usual size, `Segmented`, `ListRow`, `Fact inline`, `TimelineItem`, `FigureCard` and other side-by-side layouts stack or wrap (`useStacked`, `useOneLine`) |
| Open and closed are announced | `Disclosure` says expanded or collapsed |

## What a screen must do

- **Give every tappable thing a label that makes sense read alone.** "50 ml more", not "+". "Edit Basil", not "Edit".
- **Set `hint` where the result is not obvious**: a block's hint "Opens watering".
- **Say states in words too**: "Due 10:30", "Was due 08:00", never a red dot alone.
- **Let layouts grow.** Do not fix heights around text. Check the largest text size.
- **Give a chart a spoken sentence for each bar** and a list of the same figures nearby.
- **Keep the reading order the visual order.** Put things in the tree in the order they appear.

## Do and don't, in code

```tsx
// Do: a label that makes sense read alone, and a hint where the result is not obvious.
<IconButton icon="plus" label="Add plant" onPress={add} />
<Block area="water" onPress={open} label="Water, 2h ago" hint="Opens watering">…</Block>

// Don't: a picture with no words, or a label that needs the screen around it.
<IconButton icon="plus" label="+" onPress={add} />
<GroupRow title="Basil" label="Edit" onPress={edit} />
```

```tsx
// Do: say a state in shape and words.
<TimelineItem title="Repot the fern" subtitle="Was due 08:00" kind="overdue" area="sow" />
<Chip label="Indoor" selected={place === 'in'} onPress={() => setPlace('in')} />

// Don't: say it in colour alone.
<Text tone="danger">Repot the fern</Text>
```

```tsx
// Do: give a chart a sentence for each bar, and the same figures as a list.
<BarChart area="water" bars={days.map((d) => ({ key: d.key, label: d.short, amount: d.count, detail: `${d.long}, ${d.count} waterings` }))} />
<ListGroup>{days.map((d) => <ListRow key={d.key} label={d.long} value={String(d.count)} />)}</ListGroup>

// Do: give a picture one sentence in its place.
<RangeBar label="Sun on the bed from 07:10 to 16:40" spans={spans} />
```

```tsx
// Do: let text wrap and rows grow. Don't: cut it off.
<Text>{plant.notes}</Text>
<Text numberOfLines={1}>{plant.notes}</Text>   // an ellipsis hides the rest from everyone
```

## Checking a screen

Tests cannot see a clipped label or a button under the keyboard. Before calling a screen done:

1. Run it on an iPhone simulator and an Android emulator.
2. Turn on VoiceOver and TalkBack, and move through every control. Each should read sensibly on its own.
3. Set the largest text size. Nothing is cut off and everything is still reachable.
4. Turn on Reduce Motion. Every animated thing appears complete.
5. Check light and dark.
