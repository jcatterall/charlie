# Layout and density

Decide where things sit, how much one screen holds, and what happens when text grows.

## One column, one thumb

- **One column of content, with 16-point gutters.** `Screen` sets them. Nothing reaches the screen's edge except a row of chips that scrolls sideways.
- **The main action is at the bottom**, large and within reach of a thumb. A screen has one primary button. A long form pins it with `Screen footer`.
- **Titles sit at the top, close buttons at the top right.** Every sheet and form uses `SheetHeader`, with the same round close button.
- **Restyle, never rearrange.** People find controls by habit. A redesign may change colour, type and shape, but not where a control sits.

```tsx
<Screen
  modal
  header={<SheetHeader title="New plant" onClose={close} />}
  footer={
    <>
      <FormError message={error} />
      <Button label="Save plant" onPress={save} />
    </>
  }>
  <TextField title="Name" value={name} onChange={setName} />
  <TextField
    title="Note"
    optional
    multiline
    value={note}
    onChange={setNote}
  />
</Screen>
```

**Do**
- Put the action people came for at the bottom.

**Don't**
- Put it in the header, in a menu, or after a long scroll with nothing pinned.

## Spacing

Use the space tokens by name, through `Stack` and `Row`. A screen never writes a number.

| Gap | Token | Use |
|---|---|---|
| 4 | `xs` | Lines of one thing: a title and its detail |
| 8 | `sm` | Things that belong together: chips in a group, a section's title and its content |
| 12 | `md` | Controls in a form; the default gap |
| 16 | `lg` | Cards and sections on a page; the page gutter |
| 24 to 32 | `xl`, `xxl` | A break between unrelated parts of a page |

Closer means more related. If two things need a divider to look separate, give them more space instead.

```tsx
<Stack gap="lg">
  <Section title="Amount">
    <Stepper
      label="Water"
      value="250"
      unit="ml"
      onMinus={less}
      onPlus={more}
    />
  </Section>
  <Stack gap="xs">
    <ListRow label="When" value="Now" onPress={pickWhen} />
    <TextField
      title="Note"
      optional
      multiline
      value={note}
      onChange={setNote}
    />
  </Stack>
</Stack>
```

## Density

A phone screen holds less than it seems to. Aim for a screen someone can take in at a glance.

- **One idea a screen, one figure a card.** A card with one figure is the same height wherever it appears. Only a card with a chart is taller.
- **Cards hold mixed content; rows of one kind are one list.** Put like rows in one `ListGroup` with thin lines between them, never a card each.
- **Say each thing once.** If the title names the period, the chart under it does not. If a card shows a figure, the list under it does not show it again.
- **At most two cards across**, and only for short figures. A half-width card alone on its row fills the row.
- **Long lists start short.** Show the first few rows and one "View more" row, not a scroll of fifty. A short list shows whole.

<!-- example: do-dont-density -->

**Do**
- Cut what the screen can do without.

**Don't**
- Add a caption to a control that explains itself, or a hint such as "Tap to see more".

## Text is never cut off

Text wraps, and its container grows. It never ends in an ellipsis, with one exception: a [`NoteRow`](components/notes.md#noterow) keeps a note's title and next line to one line each, because the whole note is one tap away.

- **Never fix a height around text.** Use `minHeight`, so a row grows at larger text sizes.
- **A short line on a card shrinks to fit**, with `useOneLine()`. Write it short enough to fit at full size on most phones. At the largest text sizes it wraps and the card grows instead, because shrunk to 0.7 of its size it would still be cut off.
- **At 1.6 times the usual text size, things side by side stack.** `useStacked()` tells you when. `Header`, `Segmented`, `ListRow`, `Fact inline`, `TimelineItem`, `FigureCard` and the other side-by-side components already do this.
- **Only the largest text may stop growing.** A page `Header`'s title grows to twice its size at most. `timer` and `display` figures are not capped, but an app may cap them with `maxFontSizeMultiplier`. A letter or figure in a shape with only so much room stops too: a `LineChart`'s scales, a `MonthGrid`'s dates and a `DayPicker`'s days, which all say more aloud.

```tsx
const fit = useOneLine();

// Shrinks to fit; wraps at the largest sizes.
<Text variant="heading" {...fit}>Around 20:30</Text>

// Wraps; the card grows.
<Text>{plant.notes}</Text>
```

**Do**
- Check every screen at the phone's largest text size.

**Don't**
- Put `numberOfLines={1}` on running text, or cap any other text to save a layout.

## Corners and surfaces

- **Three surfaces**: the page (`bg`), a card on it (`surface`), and a quiet control or panel (`fill`). Never put a card inside a card.
- **Corners come from the theme**: cards and blocks use `lg`, sheets use `sheet`, and buttons and chips are pills. An inner corner is the outer radius minus the gap between them.
- **Flat by default.** Only something that floats over the page, such as a toast, casts a shadow.

## iPhone and Android

Both must be right. Safe areas, the keyboard and sheets behave differently on each, and `Screen` handles all three, so a screen never works around them. Icons are SF Symbols on iPhone and Material Symbols on Android, outlined on both. Check every change on both phones.
