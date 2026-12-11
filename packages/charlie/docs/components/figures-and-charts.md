# Figures and charts

How to show a number, a share, progress and figures over time. The rules behind these components are in [Data display](../data-display.md).

| Need | Component |
|---|---|
| One figure, with what it is compared with | `FigureCard` |
| A few small figures side by side | `Fact` in a `FactRow` (see [Patterns](patterns.md)) |
| Progress against a goal the person set | `Meter` |
| How a whole divides into parts | `SplitBar` |
| A figure for each day, week or step | `BarChart`, with `ChartLegend` for stacked bars |
| When things happened along one stretch of time | `RangeBar` |
| A week of small bars on a full-width grid card | `MiniBars` |

Charts are drawn with plain views, so they need no SVG library and no new native build. They do not animate; only `Meter` moves, and it has a still version under Reduce Motion. Each chart reads as one sentence or one sentence a bar, and no part is told apart by colour alone: series have shapes, lines have dashes, and the words carry the figures.

## FigureCard

One figure with the figure it is compared with beside it. The comparison is muted text with an optional arrow, and it is never coloured: a change is not good or bad by itself.

<!-- example: figure-card -->

```tsx
<FigureCard title="Waterings" value="24" unit="this week" comparison="Was 19" direction="up" area="water"
  facts={[{ label: 'Longest gap', value: '2 days' }, { label: 'Last', value: 'Today, 08:10' }]}
  onPress={openWatering} hint="Opens watering" />

<Row>
  <FigureCard fill title="Sown" value="12" comparison="Usually 9" direction="up" area="sow" />
  <FigureCard fill title="Harvested" value="3 kg" comparison={null} area="harvest" />
</Row>
```

`comparison` must be given. Pass the usual figure or the period before in a few words ("Was 19", "Usually 3 a week"); pass words where history is short ("Not enough history yet"); pass `null` only when there is honestly nothing to compare with.

The card is one screen-reader stop, read as one sentence with every fact, whatever fits on screen: "Waterings: 24 this week, up. Was 19, Longest gap 2 days, Last Today, 08:10". With `onPress` it is a button with an arrow at its right; without, a plain view, never a disabled button. With `facts` a block leaves its corner shape out, so the figures have room. At large text sizes the facts move under the figure and the arrow is dropped. Text wraps rather than being cut short.

<!-- example: do-dont-figure -->

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | What the figure is, in one or two words. |
| `value` | `string` | required | The figure, already written as it should read. |
| `comparison` | `string \| null` | required | The usual figure or the period before; `null` when nothing can be compared. |
| `unit` | `string` | none | What the figure counts, written small after it. |
| `direction` | `Direction` | none | `'up'`, `'down'` or `'same'`: an arrow or an equals sign before the comparison, in the same muted colour. Read aloud as "up", "down" or "about the same". |
| `area` | `Area` | none | Makes the card a block of that area's colour. Without it, a plain card. |
| `soft` | `boolean` | none | The paler block, for a guess rather than a fact. |
| `facts` | `{ label: string; value: string }[]` | none | Up to three short figures down the right-hand side. Any past three are not drawn or read. |
| `size` | `'md' \| 'lg'` | `'md'` | `lg` draws the figure at the size of a page's one standout number. |
| `onPress` | `() => void` | none | Makes the card a button, with an arrow at its right. |
| `hint` | `string` | none | What a tap does, for a screen reader: "Opens watering". |
| `fill` | `boolean` | none | Shares a row's width equally with sibling cards. |

**Do** compare like with like: a day that is not over against earlier days up to the same time. **Don't** colour a figure red or green, add "Great" or "Low", or draw a guess larger than a fact.

## Meter

How far along something is, against a goal the person set themselves: a label, the figures in words, and a bar in one colour.

<!-- example: meter -->

```tsx
<Meter label="Beds weeded" value={3} goal={5} text="3 of 5" area="weed" />
```

The bar is the same colour under, at and past the goal. Past it the bar is full and the words say the rest ("7 of 5"). A change moves the bar over 180 ms; with Reduce Motion on it is drawn at its new length at once. A screen reader meets one progress bar, read as the label and `text` ("Beds weeded: 3 of 5"). A `goal` of 0 draws an empty bar.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | What is being counted. |
| `value` | `number` | required | How far along it is. |
| `goal` | `number` | required | The figure the person set. |
| `text` | `string` | required | The figures in words, shown and read aloud: "3 of 5". |
| `area` | `Area` | none | Draws the bar in that area's mark on a track of its block. Without it, ink on grey. |

**Do** use it only for a goal the person chose. **Don't** set goals for people, turn the bar red, or add streaks.

## SplitBar

One bar split in proportion to each part, over a row per part with the part's shape, name and figure. The rows carry the meaning, so the bar is never the only way to read it.

<!-- example: split-bar -->

```tsx
<Card>
  <SplitBar parts={[
    { label: 'Indoor', amount: 9, detail: '9 plants', area: 'water' },
    { label: 'Outdoor', amount: 3, detail: '3 plants', area: 'sow' },
  ]} />
</Card>
```

The bar is hidden from screen readers. Each row is one stop, read as its label and detail ("Indoor: 9 plants"), with the area's shape beside the name. A very small part keeps a sliver of the bar at least 4 points wide.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `parts` | `SplitPart[]` | required | Each part's `label`, `amount`, `detail` (its figure in words) and `area`. A part with no amount keeps its row and leaves the bar. Give each part a different `label`. |

**Do** keep to two to five parts. **Don't** use it for parts that do not add up to one whole.

## BarChart and ChartLegend

One bar per day, week or other step, on a `Card`. Tapping a bar names it and its figure in the band above the bars, so nothing floats over them on a small screen. Each bar is a button that reads its sentence aloud.

<!-- example: bar-chart -->

```tsx
<Card>
  <Stack gap="sm">
    <Row><MarkBadge area="water" /><Text variant="bodyStrong">Waterings a day</Text></Row>
    <BarChart area="water" average={3.4} bars={week.map((d) => ({
      key: d.date, label: d.weekday, amount: d.count, partial: d.isToday,
      detail: `${d.dayName}, ${d.count} ${d.count === 1 ? 'watering' : 'waterings'}`,
    }))} />
    <ChartLegend items={[{ label: 'Watered', area: 'water' }, { label: 'Average', mark: 'dash' }]} />
  </Stack>
</Card>
```

- Each bar is a button read as its `detail`, and marked selected while it is the tapped one. Tapping it again clears it. While one bar is chosen, the others fade, and the band above says its `detail`. The band is a polite live region, so TalkBack on Android also announces it.
- A bar with nothing is a short grey stub, so the day still has its place.
- `partial` marks a day or week that is not over: it keeps its full colour and gains a dashed ink outline. A paler bar would drop below 3:1.
- `average` draws a dashed ink line labelled "Avg".
- `segments` in place of `amount` stacks parts in each area's colour; name them in a `ChartLegend`, which shows each area's shape as well as its colour.
- The scale runs from 0 to a little above the tallest bar or the average, whichever is higher, with its top figure written at the top left. The labels under the bars are centred on each bar, may be wider than it, and shrink to fit one line.

`ChartLegend` draws each item as its area's shape, a dashed ink line or the accent "now" line, followed by its label. The items wrap onto more lines when they do not fit.

<!-- example: chart-legend -->

### Props

**BarChart**

| Prop | Type | Default | Use |
|---|---|---|---|
| `bars` | `Bar[]` | required | Each bar's `key`, `label` (under it, or `''` for a gap), `detail` (its sentence), `amount` or `segments` (each a `BarSegment`: `{ amount, area }`), and `partial`. |
| `area` | `Area` | required | The colour of bars given as one `amount`. |
| `average` | `number` | none | Draws a dashed line at this figure. |
| `averageLabel` | `string` | `'Avg'` | The word beside the average line. |
| `hint` | `string` | none | Shown in the band until a bar is tapped. Leave it out when the chart explains itself. |
| `height` | `number` | `160` | The height of the bars' area. Shorter for a chart inside a summary card. |
| `format` | `(top: number) => string` | rounds it | How the figure at the top of the scale is written, for example with a unit. |

**ChartLegend**

| Prop | Type | Default | Use |
|---|---|---|---|
| `items` | `LegendItem[]` | required | Each item's `label`, and either `area` (a series, drawn as its shape) or `mark`: `'dash'` for a dashed ink line such as an average, `'line'` for the accent "now" line. An item with neither is drawn as a dash. Give each item a different `label`. |

**Do** title the chart with what and how ("Waterings a day"), write each bar's `detail` as a whole sentence, and put a list of the same figures on the page. **Don't** put two scales on one chart, colour a bar as high or low, or rely on tapping bars in a chart of 30 days: they are too thin to hit, so the list beside it does that job.

## RangeBar

One stretch of time or distance as a bar, with a block for each span along it: a day from midnight to midnight, a season, a route.

<!-- example: range-bar -->

```tsx
<RangeBar label="Sun on the bed from 07:10 to 16:40. Shade expected from 18:00."
  marker={0.52}
  ticks={[{ at: 0, label: '00' }, { at: 0.25, label: '06' }, { at: 0.5, label: '12' }, { at: 0.75, label: '18' }]}
  spans={[
    { key: 'sun', start: 0.3, end: 0.69, area: 'harvest' },
    { key: 'shade', start: 0.75, end: 0.9, area: 'water', expected: true },
  ]} />
```

It is a picture, so it is one screen-reader stop and `label` is the one sentence heard in its place; write what the spans add up to. An `expected` span is a dashed outline, never a paler block. A very short span keeps a visible width of 6 points. Spans and the marker are kept within the bar. A tick that the "Now" word would overlap steps aside, and a tick or marker word near the right end is pulled in so it is not cut off.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `spans` | `RangeSpan[]` | required | Each span's `key`, `start` and `end` (shares of the bar from 0 to 1), `area`, and `expected`. |
| `label` | `string` | required | The sentence read aloud in place of the picture. |
| `ticks` | `RangeTick[]` | `[]` | Points named along the scale: `{ at, label }`. |
| `marker` | `number` | none | Where "now" is, from 0 to 1, as an accent line. |
| `markerLabel` | `string` | `'Now'` | The word under the marker. |

**Do** give bars that sit together the same scale and ticks, so they can be read against each other. **Don't** draw single moments as dots along it: list them, with their times.

## MiniBars

A small row of bars for the right of a full-width `BlockCard` on the [card grid](grid.md), such as a week of rain: one bar a day in the area's mark colour, a faint flat line for a day with none, and a short label under each.

<!-- example: mini-bars -->

```tsx
<BlockCard size="full" area="water" title="Rain" value="14 mm" detail="This week"
  label="Rain: 14 mm this week" onPress={openWeather}
  wide={<MiniBars area="water" label="Rain by day: Monday none, Tuesday 4 mm, Wednesday 10 mm"
    bars={[{ label: 'M', amount: 0 }, { label: 'T', amount: 4 }, { label: 'W', amount: 10 }]} />} />
```

It is a glance, not a chart, so nothing on it is tapped. The whole row is one screen-reader stop, read as `label`, and the card's own figure says the total. Every bar has a figure in `label`, so a day is never told apart by colour or height alone. The bars are at most 44 points tall, so a full-width card keeps the grid's one height. The tallest bar fills that height and the rest are in proportion; a bar with any amount is at least 4 points tall. The row takes up to 55% of the card's width.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `bars` | `{ label: string; amount: number }[]` | required | A bar for each day, in order. `label` is the short word under it ("M", "Tue"); an `amount` of 0 or less is a flat line. |
| `area` | `Area` | required | The area whose mark colour the bars take. |
| `label` | `string` | required | The one sentence read in place of the row, with each day's figure: "Rain by day: today none, Saturday 4 mm". |

**Do** say every day's figure in `label`, and the total on the card. **Don't** use it off a block, or for more than a week or so of bars: it has no scale, and the labels grow too narrow to read.

## Types

`Direction` is `'up' | 'down' | 'same'`. `SplitPart` is `{ label, amount, detail, area }`. `Bar` is `{ key, label, detail, amount?, segments?, partial? }`, and `BarSegment` is `{ amount, area }`. `LegendItem` is `{ label, area?, mark? }`. `RangeSpan` is `{ key, start, end, area, expected? }`, and `RangeTick` is `{ at, label }`.
