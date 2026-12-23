# Figures and charts

These components show one number, a share of a whole, progress towards a goal, or figures over time. The rules behind them are in [Data display](../data-display.md).

| Need | Component | Example |
|---|---|---|
| One figure, with what it is compared with | `FigureCard` | "Waterings: 24 this week. Was 19" |
| A few small figures side by side | `Fact` in a `FactRow` (see [Patterns](patterns.md)) | "Sown 12 · Harvested 3 kg" |
| Progress towards a goal the person set | `Meter` | "Beds weeded: 3 of 5" |
| How a whole divides into parts | `SplitBar` | 9 indoor plants and 3 outdoor |
| A figure for each day, week or step | `BarChart`, with `ChartLegend` for stacked bars | Waterings each day this week |
| One measure over time, with uneven gaps between figures | `LineChart` | A plant's height, measured now and then |
| Several figures a day, side by side | `DayTable` | Waterings and hours of sun for each day this week |
| When things happened along one stretch of time | `RangeBar` | Sun on a bed from 07:10 to 16:40 |
| A week of small bars on a full-width grid card | `MiniBars` | Rain each day this week |

Charts are drawn with plain views, so they need no SVG library and no new native build. They do not animate. Only `Meter` moves, and it has a still version under Reduce Motion.

A screen reader hears each chart as one sentence, or one sentence for each bar. No part is told apart by colour alone: series have shapes, lines have dashes, and the words carry the figures.

## FigureCard

A `FigureCard` shows one figure with the figure it is compared with beside it. The comparison is muted text with an optional arrow. It is never coloured, because a change is not good or bad by itself.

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

`comparison` is required. Pass one of these:

- **The usual figure or the period before**, in a few words: "Was 19", "Usually 3 a week".
- **Words, when history is short**: "Not enough history yet".
- **`null`**, only when there is truly nothing to compare with.

The card is one screen-reader stop. It is read as one sentence with every fact, even facts that do not fit on screen: "Waterings: 24 this week, up. Was 19, Longest gap 2 days, Last Today, 08:10".

- **With `onPress`** it is a button with an arrow on its right. Without it, it is a plain view, never a disabled button.
- **With `facts`**, a block leaves out its corner shape, so the figures have room.
- **At large text sizes**, the facts move under the figure and the arrow is dropped. Text wraps rather than being cut short.

Use a `FigureCard` when one figure is the point of the card. For three small figures of equal weight, use a `FactRow` instead.

<!-- example: do-dont-figure -->

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | What the figure is, in one or two words. |
| `value` | `string` | required | The figure, already written as it should read. |
| `comparison` | `string \| null` | required | The usual figure or the period before. `null` when nothing can be compared. |
| `unit` | `string` | none | What the figure counts, written small after it. |
| `direction` | `Direction` | none | `'up'`, `'down'` or `'same'`. Draws an arrow or an equals sign before the comparison, in the same muted colour. Read aloud as "up", "down" or "about the same". |
| `area` | `Area` | none | Makes the card a block in that area's colour. Without it, the card is plain. |
| `soft` | `boolean` | none | Uses the paler block, for a guess rather than a fact. |
| `facts` | `{ label: string; value: string }[]` | none | Up to three short figures down the right side. Any past three are not drawn or read. |
| `size` | `'md' \| 'lg'` | `'md'` | `lg` draws the figure at the size of a page's one standout number. |
| `onPress` | `() => void` | none | Makes the card a button, with an arrow on its right. |
| `hint` | `string` | none | Tells a screen reader what a tap does: "Opens watering". |
| `fill` | `boolean` | none | Shares a row's width equally with the cards beside it. |

**Do** compare like with like: a day that is not over against earlier days up to the same time. **Don't** colour a figure red or green, add "Great" or "Low", or draw a guess larger than a fact.

## Meter

A `Meter` shows progress towards a goal the person set themselves. It has a label, the figures in words, and a bar in one colour.

<!-- example: meter -->

```tsx
<Meter label="Beds weeded" value={3} goal={5} text="3 of 5" area="weed" />
```

- **Past the goal**, the bar stays the same colour and is full. The words say the rest: "7 of 5".
- **A change** moves the bar over 180 ms. With Reduce Motion on, it is drawn at its new length at once.
- **A screen reader** hears one progress bar, read as the label and `text`: "Beds weeded: 3 of 5".
- **A `goal` of 0** draws an empty bar.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | What is being counted. |
| `value` | `number` | required | How far along it is. |
| `goal` | `number` | required | The figure the person set. |
| `text` | `string` | required | The figures in words, shown and read aloud: "3 of 5". |
| `area` | `Area` | none | Draws the bar in that area's mark colour on a track of its block colour. Without it, ink on grey. |

**Do** use it only for a goal the person chose. **Don't** set goals for people, turn the bar red, or add streaks.

## SplitBar

A `SplitBar` shows how a whole divides into parts. It draws one bar split in proportion, over a row for each part with the part's shape, name and figure. The rows carry the meaning, so the bar is never the only way to read it.

<!-- example: split-bar -->

```tsx
<Card>
  <SplitBar parts={[
    { label: 'Indoor', amount: 9, detail: '9 plants', area: 'water' },
    { label: 'Outdoor', amount: 3, detail: '3 plants', area: 'sow' },
  ]} />
</Card>
```

The bar is hidden from screen readers. Each row is one stop, read as its label and detail: "Indoor: 9 plants". A very small part keeps a piece of the bar at least 4 points wide.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `parts` | `SplitPart[]` | required | Each part's `label`, `amount`, `detail` (its figure in words) and `area`. A part with no amount keeps its row but leaves the bar. Give each part a different `label`. |

**Do** keep to two to five parts. **Don't** use it for parts that do not add up to one whole.

## BarChart and ChartLegend

A `BarChart` draws one bar for each day, week or other step, on a `Card`. Tapping a bar shows its sentence in the band above the bars, so no label covers the bars on a small screen.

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

- **Each bar is a button** read as its `detail`, and marked selected while it is the tapped one. Tapping it again clears it. While one bar is chosen, the others fade and the band above shows its `detail`. The band is a polite live region, so TalkBack on Android also announces it.
- **A bar with nothing** is a short grey stub, so the day keeps its place.
- **`partial`** marks a day or week that is not over. The bar keeps its full colour and gets a dashed ink outline, because a paler bar would drop below 3:1 contrast.
- **`average`** draws a dashed ink line labelled "Avg". Its gaps are the surface colour, so it shows across a dark bar; keep the chart on a plain `Card`.
- **`segments`**, in place of `amount`, stacks parts in each area's colour. Name them in a `ChartLegend`, which shows each area's shape as well as its colour.
- **The scale** runs from 0 to a little above the tallest bar or the average, whichever is higher. Its top figure is written at the top left. The labels under the bars are centred on each bar, may be wider than it, and shrink to fit one line.

`ChartLegend` draws each item as its area's shape, a dashed ink line or the accent "now" line, followed by its label. Items wrap onto more lines when they do not fit.

<!-- example: chart-legend -->

Use `BarChart` on a page about one thing, where people tap bars to read them. On a grid card that only needs a glance, use `MiniBars`.

### Props

**BarChart**

| Prop | Type | Default | Use |
|---|---|---|---|
| `bars` | `Bar[]` | required | Each bar's `key`, `label` (under it, or `''` for a gap), `detail` (its sentence), `amount` or `segments` (each a `BarSegment`: `{ amount, area }`), and `partial`. |
| `area` | `Area` | required | The colour of bars given as one `amount`. |
| `average` | `number` | none | Draws a dashed line at this figure. |
| `averageLabel` | `string` | `'Avg'` | The word beside the average line. |
| `hint` | `string` | none | Shown in the band until a bar is tapped. Leave it out when the chart explains itself. |
| `height` | `number` | `160` | The height of the bars' area. Use less for a chart inside a summary card. |
| `format` | `(top: number) => string` | rounds it | How the figure at the top of the scale is written, for example with a unit. |

**ChartLegend**

| Prop | Type | Default | Use |
|---|---|---|---|
| `items` | `LegendItem[]` | required | Each item's `label`, and either `area` (a series, drawn as its shape) or `mark`. `mark` is `'dash'` for a dashed ink line such as an average, or `'line'` for the accent "now" line. An item with neither is drawn as a dash. Give each item a different `label`. |

**Do**
- Title the chart with what it counts and per what: "Waterings a day".
- Write each bar's `detail` as a whole sentence: "Tuesday, 4 waterings".
- Put a list of the same figures on the page.

**Don't**
- Put two scales on one chart, or colour a bar as high or low.
- Rely on tapping bars in a chart of 30 days. The bars are too thin to hit, so the list beside the chart does that job.

## LineChart

A `LineChart` draws one measure over time on a `Card`: a point for each figure, joined in order by a line. The distance between points is true, so a month with no figures shows as a gap. For a figure every day or week, use a `BarChart`.

<!-- example: line-chart -->

```tsx
<Card>
  <Stack gap="sm">
    <Row><MarkBadge area="sow" /><Text variant="bodyStrong">Sunflower height</Text></Row>
    <LineChart area="sow" unit="cm" xFrom={0} xTo={56}
      xTicks={(most) => weekMarks(56, most)} yTicks={(most) => roundFigures(heights, most)}
      points={heights.map((h) => ({ key: h.id, x: h.day, y: h.cm, detail: `${h.date}: ${h.cm} cm` }))} />
  </Stack>
</Card>
```

- **Each point is a button** read as its `detail`, and marked selected while it is the tapped one. Its touch target is its whole column, up to halfway to the next point. The band above the chart shows the tapped point's `detail`; tapping it again clears it.
- **Your screen gives the marks on both scales.** `xTicks` and `yTicks` are called with how many there is room for, so fewer are drawn on a narrow phone or in larger text. The first and last of `yTicks` are the ends of the scale, so choose them to hold every point.
- **In larger text** the words on the scales grow to twice their size at most, and the plot keeps its height.
- **It does not animate**, so there is nothing to change for Reduce Motion.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `points` | `LinePoint[]` | required | Each point's `key`, `x` and `y` (in the units of the scales) and `detail` (its sentence), in order along the chart. |
| `area` | `Area` | required | The points and line take this area's mark colour. |
| `xFrom`, `xTo` | `number` | required | Where the chart starts and ends. |
| `xTicks` | `(most: number) => LineTick[]` | required | The marks along the foot, each `{ at, label }`: at most `most` of them. Keep a label to about six letters. |
| `yTicks` | `(most: number) => number[]` | required | Round figures for the scale up the side, lowest first. |
| `yLabel` | `(value: number) => string` | `String` | How a figure on that scale is written. Keep it to about five characters. |
| `unit` | `string` | required | The scale's unit, written once above it: "cm". |
| `xTitle` | `string` | none | A line under the chart, only when its marks do not say it all: "Weeks from sowing". |
| `tag` | `string` | none | A small label at the top left for how the chart is drawn: "Estimated". |

**Do** put a list of the same figures on the page, for anyone who cannot hit a point. **Don't** draw a range a figure ought to be in, or two measures on one chart.

## DayTable

A `DayTable` shows several figures a day in aligned columns, one row for each day, so a measure can be read down its column. It is its own surface, like a `ListGroup`, so put it straight on the page.

<!-- example: day-table -->

```tsx
<DayTable
  columns={[{ key: 'water', label: 'Water', area: 'water' }, { key: 'sun', label: 'Sun', area: 'harvest', wide: true }]}
  rows={days.map((d) => ({
    key: d.iso, label: d.short, note: d.isToday ? 'so far' : undefined, none: d.noted ? undefined : 'Nothing noted',
    cells: [{ text: String(d.waterings), muted: d.waterings === 0 }, { text: d.sun }],
    spoken: d.sentence, onPress: () => openDay(d.iso),
  }))} />
```

- **Each row is one stop** for a screen reader, read as `spoken`, so write the figures with their names: "Wednesday 9 December: 3 waterings, 5 hours of sun". The headings are not read by themselves.
- **A row is a button** with an arrow only when it has an `onPress`.
- **In larger text** the columns widen, and drop under the day when they no longer fit beside it, still aligned.
- **It does not animate**, so there is nothing to change for Reduce Motion.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `columns` | `DayTableColumn[]` | required | Each column's `key`, `label` (one short word), optional `area` (draws its shape over the heading) and `wide` (room for a length of time such as "13h 37m"). |
| `rows` | `DayTableRow[]` | required | Each day's `key`, `label` ("Wed 9"), `cells` (a `{ text, muted? }` for each column, in order) and `spoken`, with optional `onPress`, `note` (muted words under the day) and `none` (words in place of the figures). |

**Do** write a zero in muted text, and `none` for a day nobody noted, which is not a day of zeros. **Don't** use more than four or five columns: they no longer fit beside the day on a narrow phone.

## RangeBar

A `RangeBar` draws one stretch of time or distance as a bar, with a block for each span along it. Use it for a day from midnight to midnight, a growing season or a route.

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

The bar is one screen-reader stop, and `label` is the one sentence heard in its place. Write what the spans add up to, as in the example above.

- **An `expected` span** is a dashed outline, never a paler block.
- **A very short span** keeps a visible width of 6 points.
- **Spans and the marker** stay within the bar.
- **Tick words** move aside when the "Now" word would overlap them. A tick or marker word near the right end is pulled in so it is not cut off.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `spans` | `RangeSpan[]` | required | Each span's `key`, `start` and `end` (shares of the bar from 0 to 1), `area`, and `expected`. |
| `label` | `string` | required | The sentence read aloud in place of the picture. |
| `ticks` | `RangeTick[]` | `[]` | Points named along the scale: `{ at, label }`. |
| `marker` | `number` | none | Where "now" is, from 0 to 1, drawn as an accent line. |
| `markerLabel` | `string` | `'Now'` | The word under the marker. |

**Do** give bars that sit together the same scale and ticks, so they can be compared. **Don't** draw single moments as dots along it. List them with their times instead.

## MiniBars

`MiniBars` is a small row of bars for the right side of a full-width `BlockCard` on the [card grid](grid.md), such as a week of rain. It draws one bar a day in the area's mark colour, a faint flat line for a day with none, and a short label under each.

<!-- example: mini-bars -->

```tsx
<BlockCard size="full" area="water" title="Rain" value="14 mm" detail="This week"
  label="Rain: 14 mm this week" onPress={openWeather}
  wide={<MiniBars area="water" label="Rain by day: Monday none, Tuesday 4 mm, Wednesday 10 mm"
    bars={[{ label: 'M', amount: 0 }, { label: 'T', amount: 4 }, { label: 'W', amount: 10 }]} />} />
```

`MiniBars` is for a glance, so nothing on it can be tapped. The whole row is one screen-reader stop, read as `label`, and the card's own figure gives the total. `label` names every day's figure, so a day is never told apart by colour or height alone.

- **Height**: bars are at most 44 points tall, so a full-width card keeps the grid's one card height. The tallest bar fills that height and the rest are in proportion.
- **Smallest bar**: a bar with any amount is at least 4 points tall.
- **Width**: the row takes up to 55% of the card's width.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `bars` | `{ label: string; amount: number }[]` | required | One bar for each day, in order. `label` is the short word under it ("M", "Tue"). An `amount` of 0 or less draws a flat line. |
| `area` | `Area` | required | The area whose mark colour the bars use. |
| `label` | `string` | required | The one sentence read in place of the row, with each day's figure: "Rain by day: today none, Saturday 4 mm". |

**Do** say every day's figure in `label`, and the total on the card. **Don't** use it outside a block, or for more than about a week of bars. It has no scale, and the labels get too narrow to read.

## Types

| Type | Shape |
|---|---|
| `Direction` | `'up' \| 'down' \| 'same'` |
| `SplitPart` | `{ label, amount, detail, area }` |
| `Bar` | `{ key, label, detail, amount?, segments?, partial? }` |
| `BarSegment` | `{ amount, area }` |
| `LegendItem` | `{ label, area?, mark? }` |
| `RangeSpan` | `{ key, start, end, area, expected? }` |
| `RangeTick` | `{ at, label }` |
| `LinePoint` | `{ key, x, y, detail }` |
| `LineTick` | `{ at, label }` |
| `DayTableColumn` | `{ key, label, area?, wide? }` |
| `DayTableCell` | `{ text, muted? }` |
| `DayTableRow` | `{ key, label, cells, spoken, onPress?, note?, none? }` |
