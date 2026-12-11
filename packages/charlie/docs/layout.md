# Layout and density

How a screen is arranged: where things sit, how much goes on one screen, and what happens when text grows.

## One column, one thumb

- **One column of content with 16-point gutters.** `Screen` sets them; nothing reaches the edge except a row of chips that scrolls sideways.
- **The main action is at the bottom, large, within reach of a thumb.** One primary button a screen. A long form pins it there with `Screen footer`.
- **Titles are at the top, close buttons top right.** Every sheet and form has the same `SheetHeader` with the same round close button.
- **Restyle, never rearrange.** People find controls by habit. A redesign changes colour, type and shape, not where a control sits.

```tsx
<Screen modal header={<SheetHeader title="New plant" onClose={close} />}
  footer={<><FormError message={error} /><Button label="Save plant" onPress={save} /></>}>
  {/* fields */}
</Screen>
```

**Do** put the action people came for at the bottom. **Don't** put it in the header, in a menu, or after a long scroll with nothing pinned.

## Spacing

Use the space tokens by name, through `Stack` and `Row`; a screen never writes a number.

| Gap | Token | Use |
|---|---|---|
| 4 | `xs` | Lines of one thing: a title and its detail |
| 8 | `sm` | Things that belong together: chips in a group, a section's title and its content |
| 12 | `md` | Controls in a form; the default gap |
| 16 | `lg` | Cards and sections on a page; the page gutter |
| 24 to 32 | `xl`, `xxl` | A break between unrelated parts of a page |

Closer means more related. If two things need a divider to look separate, they need more space instead.

```tsx
<Stack gap="lg">
  <Section title="Amount"><Stepper value="250" unit="ml" label="Water" onMinus={less} onPlus={more} /></Section>
  <Stack gap="xs">
    <ListRow label="When" value="Now" onPress={pick} />
    <TextField title="Note" optional value={note} onChange={setNote} multiline />
  </Stack>
</Stack>
```

## Density

A phone screen holds less than it seems to. Aim for a screen that can be taken in at a glance.

- **One idea a screen, one figure a card.** A card with one figure is one height wherever it appears; only a card with a chart is taller.
- **Cards are for mixed content; like rows are one list.** Rows of the same kind go in one `ListGroup` with thin lines between them, never a card each.
- **Say a thing once.** If the title names the period, the chart below does not repeat it. If a card shows a figure, the list under it does not show it again.
- **Two cards across at most**, and only for short figures. A half-width card left alone on its row should fill the row.
- **Short lists show whole; long ones start short.** Show the first few with one "View more" row rather than a scroll of fifty.

<!-- example: do-dont-density -->

**Do** cut what the screen can do without. **Don't** add a caption to a control that explains itself, or a hint such as "Tap to see more".

## Text never truncates

Text is never cut off with an ellipsis. Running text wraps and its container grows.

- **Do not fix a height around text.** Use `minHeight`, so a row grows at larger text sizes.
- **A short line on a card shrinks to fit** with `useOneLine()`, and is written short enough to fit at full size on most phones. At the largest text sizes it wraps instead and the card grows, because shrunk to 0.7 it would still be cut off.
- **At 1.6 times the usual text size, things that sit side by side stack.** `useStacked()` says when. `Segmented`, `ListRow`, `Fact inline`, `TimelineItem`, `FigureCard` and the other side-by-side components do it already.
- **Only the largest figures may stop growing**: the `timer` and `display` variants.

```tsx
const fit = useOneLine();
<Text variant="heading" {...fit}>Around 20:30</Text>       // shrinks to fit, wraps at the largest sizes
<Text>{plant.notes}</Text>                                  // wraps; the card grows
```

**Do** check every screen at the phone's largest text size. **Don't** write `numberOfLines={1}` on running text, or cap `maxFontSizeMultiplier` to save a layout.

## Corners and surfaces

- **Three surfaces**: the page (`bg`), a card on it (`surface`), and a quiet control or panel (`fill`). Do not nest a card in a card.
- **Corners come from the theme**: cards and blocks `lg`, sheets `sheet`, buttons and chips are pills. An inner corner is the outer radius minus the gap between them.
- **Flat by default.** Only something floating over the page, such as a toast, casts a shadow.

## iPhone and Android

Both must be right. `Screen` handles safe areas, the keyboard and sheets, which differ between the two, so a screen never works around them. Icons are SF Symbols on iPhone and Material Symbols on Android, outlined on both. Check every change on both.
