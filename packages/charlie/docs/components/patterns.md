# Patterns

These are small components for quiet lines, numbered steps and small figures that many screens need. `Tile` and `ChoiceList` are in [Choices](choices.md), `MoreButton` is in [Buttons](buttons.md) and `MenuTile` is in [Lists](lists.md).

## IconLine

An `IconLine` is one line of small muted text with an icon in front, such as the next event on a page. With `area` it shows that area's shape instead of an icon. With `onPress` a tap goes to the thing it names.

<!-- example: icon-line -->

```tsx
<IconLine icon="calendar" text="Seed swap, Sat 10:00" onPress={openCalendar} />
<IconLine area="water" text="3 plants due today" />
```

- **A line you can tap** shows an arrow. It looks 32 points tall, but its tap area is 48.
- **A line that goes nowhere** is one plain stop for a screen reader. It is never a disabled button, which a screen reader would call "dimmed".

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `text` | `string` | required | The line's words. |
| `icon` | `IconName` | none | The symbol before the words. |
| `area` | `Area` | none | Shows that area's shape instead of an icon. |
| `onPress` | `() => void` | none | Makes the line a button and shows an arrow. |
| `label` | `string` | none | What a screen reader says instead of `text`. |

**Do** keep it to one short line that names where a tap goes. **Don't** pass both `icon` and `area`: only the area's shape is drawn.

## StepList

A `StepList` is a card of numbered steps, one short line each. Use it to explain a task done somewhere else, such as how to export a reading list from another app. The numbers sit on circles in the area's block colour. Each step is one screen-reader stop, read with its number: "Step 1, Open Settings". `StepList` is unchanged in 0.3.0.

<!-- example: step-list -->

```tsx
<StepList area="sow" steps={['Open Settings in the other app', 'Tap Export', 'Choose Spreadsheet']} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `steps` | `string[]` | required | The steps in order, one short line each. No two steps can be the same. |
| `area` | `Area` | required | The area whose block colour the number circles use. |

**Do** use the other app's own button names, in its words.

## Fact and FactRow

A `Fact` is a small label over a figure, with an optional line of context. A screen reader reads it as one sentence: "Longest gap: 6 days, In March". `FactRow` puts facts side by side, each an equal share of the row, and wraps them onto more lines at large text sizes.

<!-- example: facts -->

```tsx
<FactRow>
  <Fact label="Longest gap" value="6 days" detail="In March" />
  <Fact label="Average" value="3 days" />
</FactRow>
<Fact inline label="Last watered" value="09:10" />
```

**`inline`** puts the label and figure on one right-aligned line, for the side of a card:
- At usual sizes the label shrinks to fit and never wraps.
- At the largest text sizes (1.6 times the usual or more), the pair starts at the left and wraps instead, so nothing is cut off.
- An inline fact draws no `detail` line, but a screen reader still reads it.

Use `Fact` for a few small figures side by side. For one large figure, use a `FigureCard` (see [Figures and charts](figures-and-charts.md)).

### Props

**Fact**

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The small label over the figure. |
| `value` | `string` | required | The figure, already formatted. |
| `detail` | `string` | none | A muted line of context under the figure. |
| `inline` | `boolean` | none | Puts label then figure on one right-aligned line, for a card's right side. Wraps from the left at the largest text sizes. Draws no `detail`. |

**FactRow**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The facts to put side by side. |

**Do** show the usual figure, or the period before, next to a figure in muted text: "Was 4 days". **Don't** colour a figure to say a change is good or bad; a change is neither by itself.
