# Figures and charts

These components show one number, a share of a whole, progress towards a goal, or figures over time. The rules behind them are in [Data display](../data-display.md).

Not sure which? See [Which one to use](#which-one-to-use).

## FigureCard

A `FigureCard` shows one figure beside what it is compared with. The comparison is never coloured, because a change is not good or bad by itself.

<!-- example: figure-card -->

```tsx
<FigureCard
  title="Waterings"
  value="24"
  unit="this week"
  comparison="Was 19"
  direction="up"
  area="water"
  facts={[
    { label: 'Longest gap', value: '2 days' },
    { label: 'Last', value: 'Today, 08:10' },
  ]}
  onPress={openWatering}
  hint="Opens watering"
/>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | What the figure is, in one or two words. |
| `value` | `string` | required | The figure, already written as it should read. |
| `comparison` | `string \| null` | required | The usual figure or the period before. `null` when nothing can be compared. |
| `unit` | `string` | none | What the figure counts, written small after it. |
| `direction` | `Direction` | none | `'up'`, `'down'` or `'same'`. Draws an arrow or an equals sign before the comparison, in the same muted colour. Read aloud as "up", "down" or "about the same". |
| `area` | `Area` | none | An [area](../areas-and-shapes.md): one kind of thing your app shows. Makes the card a block in its colour. Without it, the card is plain. |
| `soft` | `boolean` | none | Uses the paler block, for a guess rather than a fact. |
| `facts` | `{ label: string; value: string }[]` | none | Up to three short figures down the right side. Any past three are not drawn or read. |
| `size` | `'md' \| 'lg'` | `'md'` | `lg` draws the figure at the size of a page's one standout number. |
| `onPress` | `() => void` | none | Makes the card a button, with an arrow on its right. |
| `hint` | `string` | none | Tells a screen reader what a tap does: "Opens watering". |
| `fill` | `boolean` | none | Shares a row's width equally with the cards beside it. |

**Do**
- Compare like with like: a day that is not over against earlier days up to the same time.

**Don't**
- Colour a figure red or green, add "Great" or "Low", or draw a guess larger than a fact.

### What to compare with

<!-- example: do-dont-figure -->

- **The usual figure or the period before**: "Was 19", "Usually 3 a week".
- **Words, when history is short**: "Not enough history yet".
- **`null`**, only when there is truly nothing to compare with.

### Good to know

- **A screen reader** hears one sentence with every fact: "Waterings: 24 this week, up. Was 19, Longest gap 2 days, Last Today, 08:10".
- **With `facts`**, a block leaves out its corner shape.
- **At large text sizes**, the facts move under the figure and text wraps.

## Meter

A `Meter` shows progress towards a goal the person set themselves.

<!-- example: meter -->

```tsx
<Meter
  label="Beds weeded"
  value={3}
  goal={5}
  text="3 of 5"
  area="weed"
/>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | What is being counted. |
| `value` | `number` | required | How far along it is. |
| `goal` | `number` | required | The figure the person set. |
| `text` | `string` | required | The figures in words, shown and read aloud: "3 of 5". |
| `area` | `Area` | none | Draws the bar in that area's mark colour on a track of its block colour. Without it, ink on grey. |

**Do**
- Use it only for a goal the person chose.

**Don't**
- Set goals for people, turn the bar red, or add streaks.

### Good to know

- **Past the goal**, the bar is full and the words say the rest: "7 of 5". A `goal` of 0 draws an empty bar.
- **A screen reader** hears one progress bar: "Beds weeded: 3 of 5".
- **With Reduce Motion on**, a change is drawn at once.

## SplitBar

A `SplitBar` shows how a whole divides into parts: one bar split in proportion, over a row for each part.

<!-- example: split-bar -->

```tsx
<Card>
  <SplitBar
    parts={[
      {
        label: 'Indoor',
        amount: 9,
        detail: '9 plants',
        area: 'water',
      },
      {
        label: 'Outdoor',
        amount: 3,
        detail: '3 plants',
        area: 'sow',
      },
    ]}
  />
</Card>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `parts` | `SplitPart[]` | required | Each part's `label`, `amount`, `detail` (its figure in words) and `area`. A part with no amount keeps its row but leaves the bar. Give each part a different `label`. |

**Do**
- Keep to two to five parts.

**Don't**
- Use it for parts that do not add up to one whole.

### Good to know

A screen reader skips the bar and reads each row: "Indoor: 9 plants". A very small part still shows, at least 4 points wide.

## BarChart and ChartLegend

A `BarChart` draws one bar for each day, week or other step, on a `Card`. Tapping a bar shows its sentence above the bars.

<!-- example: bar-chart -->

```tsx
const bars = week.map((d) => ({
  key: d.date,
  label: d.weekday,
  amount: d.count,
  partial: d.isToday,
  detail: `${d.dayName}, ${d.count} waterings`,
}));

<Card>
  <Stack gap="sm">
    <Row>
      <MarkBadge area="water" />
      <Text variant="bodyStrong">Waterings a day</Text>
    </Row>
    <BarChart area="water" average={3.4} bars={bars} />
    <ChartLegend
      items={[
        { label: 'Watered', area: 'water' },
        { label: 'Average', mark: 'dash' },
      ]}
    />
  </Stack>
</Card>
```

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
- Rely on tapping bars in a chart of 30 days. They are too thin to hit.

<!-- example: chart-legend -->

### Good to know

- **Each bar is a button** read as its `detail`. Tapping it again clears it.
- **A bar with nothing** is a short grey stub, so the day keeps its place.
- **`partial`** marks a day or week that is not over, with a dashed outline.
- **`segments`**, in place of `amount`, stacks parts in each area's colour. Name them in a `ChartLegend`.
- **The scale** always starts at 0.
- **For a glance** on a grid card, use `MiniBars`.
- **The average line** has gaps in the surface colour, so it shows across a dark bar. Keep the chart on a plain `Card`.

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

A `RangeBar` draws one stretch of time or distance as a bar, with a block for each span along it. Use it for a day, a growing season or a route.

<!-- example: range-bar -->

```tsx
<RangeBar
  label="Sun from 07:10 to 16:40. Shade expected from 18:00."
  marker={0.52}
  ticks={[
    { at: 0, label: '00' },
    { at: 0.25, label: '06' },
    { at: 0.5, label: '12' },
    { at: 0.75, label: '18' },
  ]}
  spans={[
    { key: 'sun', start: 0.3, end: 0.69, area: 'harvest' },
    {
      key: 'shade',
      start: 0.75,
      end: 0.9,
      area: 'water',
      expected: true,
    },
  ]}
/>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `spans` | `RangeSpan[]` | required | Each span's `key`, `start` and `end` (shares of the bar from 0 to 1), `area`, and `expected`. |
| `label` | `string` | required | The sentence read aloud in place of the picture. |
| `ticks` | `RangeTick[]` | `[]` | Points named along the scale: `{ at, label }`. |
| `marker` | `number` | none | Where "now" is, from 0 to 1, drawn as an accent line. |
| `markerLabel` | `string` | `'Now'` | The word under the marker. |

**Do**
- Say in `label` what the spans add up to. It is all a screen reader hears.
- Give bars that sit together the same scale and ticks, so they can be compared.

**Don't**
- Draw single moments as dots along it. List them with their times instead.

### Good to know

- **An `expected` span** is a dashed outline.
- **A very short span** keeps a visible width of 6 points.
- **Tick words** move aside when the "Now" word would overlap them.

## MiniBars

`MiniBars` is a small row of bars for the right side of a full-width `BlockCard` on the [card grid](grid.md), such as a week of rain.

<!-- example: mini-bars -->

```tsx
const rain = (
  <MiniBars
    area="water"
    label="Rain by day: Monday none, Tuesday 4 mm"
    bars={[
      { label: 'M', amount: 0 },
      { label: 'T', amount: 4 },
    ]}
  />
);

<BlockCard
  size="full"
  area="water"
  title="Rain"
  value="4 mm"
  detail="This week"
  label="Rain: 4 mm this week"
  onPress={openWeather}
  wide={rain}
/>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `bars` | `{ label: string; amount: number }[]` | required | One bar for each day, in order. `label` is the short word under it ("M", "Tue"). An `amount` of 0 or less draws a flat line. |
| `area` | `Area` | required | The area whose mark colour the bars use. |
| `label` | `string` | required | The one sentence read in place of the row, with each day's figure: "Rain by day: today none, Saturday 4 mm". |

**Do**
- Say every day's figure in `label`, and the total on the card.

**Don't**
- Use it outside a block, or for more than about a week of bars. It has no scale, and the labels get too narrow to read.

### Good to know

- **Nothing on it can be tapped.** The whole row is one screen-reader stop, read as `label`.
- **The tallest bar** fills the height, unless every amount is below 1. The rest are in proportion.
- **Width**: the row takes up to 55% of the card's width.

## Which one to use

| Need | Component | Example |
|---|---|---|
| One figure, with what it is compared with | `FigureCard` | "Waterings: 24 this week. Was 19" |
| A few small figures side by side | `Fact` in a `FactRow` (see [Steps and facts](patterns.md)) | "Sown 12 · Harvested 3 kg" |
| Progress towards a goal the person set | `Meter` | "Beds weeded: 3 of 5" |
| How a whole divides into parts | `SplitBar` | 9 indoor plants and 3 outdoor |
| A figure for each day, week or step | `BarChart`, with `ChartLegend` for stacked bars | Waterings each day this week |
| One measure over time, with uneven gaps between figures | `LineChart` | A plant's height, measured now and then |
| Several figures a day, side by side | `DayTable` | Waterings and hours of sun for each day this week |
| When things happened along one stretch of time | `RangeBar` | Sun on a bed from 07:10 to 16:40 |
| A week of small bars on a full-width grid card | `MiniBars` | Rain each day this week |

Charts need no SVG library and no new native build. Only `Meter` moves, and it is still under Reduce Motion.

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
