# People and days

These components show who shares something (`Avatar`, `AvatarStack`, `PeopleCard`), what somebody may do (`CanList`), and let people pick a day in a week (`WeekStrip`) or a month (`MonthGrid`), or the days of the week something happens on (`DayPicker`), with rules for choosing a date or time.

## Avatar and AvatarStack

An `Avatar` shows a person as their initials. An `AvatarStack` overlaps several people who share something, and counts those past its limit.

<!-- example: avatars -->

```tsx
<Avatar name="Ada Okoro" area="sow" />
<AvatarStack
  named
  people={[
    { name: 'Ada', area: 'sow' },
    { name: 'Ben', area: 'water' },
    { name: 'Cleo' },
    { name: 'Dev' },
  ]}
/>
```

### Props

**Avatar**

| Prop | Type | Default | Use |
|---|---|---|---|
| `name` | `string` | required | The person's name. Its initials are drawn, and the whole name is read aloud. |
| `area` | `Area` | none | An [area](../areas-and-shapes.md), one kind of thing your app shows. Colours the patch with its block colour. Grey without it. |
| `size` | `number` | `40` | The patch's smallest width and height, in points. Below 36 the letters are caption size. |
| `ringed` | `boolean` | none | Draws a ring in the surface colour, for avatars that overlap. |
| `picture` | `ReactNode` | none | Fills the patch in place of the initials: a photo or a drawing. |

**AvatarStack**

| Prop | Type | Default | Use |
|---|---|---|---|
| `people` | `Person[]` | required | Each person's `name` and optional `area`. Names must differ, because each is the avatar's key. |
| `max` | `number` | `3` | How many avatars to draw. The rest are counted on one patch ("+2") and read as "and 2 more". |
| `size` | `number` | `32` | Each patch's smallest size, in points. |
| `named` | `boolean` | none | Writes the same sentence of names beside the avatars. |

**Types:** `Person` is `{ name: string; area?: Area }`.

**Do**
- Name people: "Added by Ada".

**Don't**
- Write "You" or "Partner" where a name is known.
- Tell people apart by colour or initials alone.
- Make an avatar a button without a label that says what it opens.

### Good to know

- **A screen reader** hears an `Avatar` as the whole name, and an `AvatarStack` as one sentence: "Ada, Ben and 2 more".
- **The patch grows** with the phone's text size, so its letters are never cut off.
- **`initials(name)`** returns the letters an avatar draws: "Ada Okoro" gives "AO" and "Ben" gives "B".

## PeopleCard

Everybody who shares something, as round faces with a name under each. It is the same card for a person who may change who is here and one who may not: leave out `onPress` and `onAdd`, and nothing on it can be tapped.

<!-- example: people-card -->

```tsx
<PeopleCard
  people={[
    { key: 'ada', name: 'Ada', line: 'Owner', area: 'sow', onPress: openAda },
    { key: 'ben', name: 'Ben', line: 'Asked on Monday', waiting: true },
  ]}
  onAdd={invite}
/>
```

| Prop | Type | Default | Use |
|---|---|---|---|
| `people` | `PeopleCardPerson[]` | required | Each has a `key`, a `name`, and optionally a `line` under it, a `picture`, an `area` and `onPress`. `waiting` draws a dashed circle for somebody asked and not here yet. |
| `onAdd` | `() => void` | none | Adds a dashed circle with a plus. |
| `addLabel` | `string` | `'Invite'` | The words under that circle. |
| `children` | `ReactNode` | none | Goes under the faces, such as buttons about somebody still waiting. |

## CanList

What somebody may and may not do, with a tick or a cross beside each. A screen reader hears "Can: Water the plants".

<!-- example: can-list -->

```tsx
<CanList
  items={[
    { can: true, text: 'Water the plants' },
    { can: false, text: 'Move them' },
  ]}
/>
```

| Prop | Type | Default | Use |
|---|---|---|---|
| `items` | `CanItem[]` | required | Each has `can` and a short `text`. |

## WeekStrip

A `WeekStrip` shows the seven days of a week side by side, to pick one. Use it for a page that shows one day at a time, such as the tasks due that day.

<!-- example: week-strip -->

```tsx
const days = week.map((d) => ({
  key: d.iso,
  weekday: d.short,
  day: String(d.dayOfMonth),
  today: d.isToday,
  marked: d.due > 0,
  label: [d.long, d.isToday && 'today', d.due && `${d.due} due`]
    .filter(Boolean)
    .join(', '),
}));

<WeekStrip value={day} onChange={setDay} days={days} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `days` | `StripDay[]` | required | Each day's `key`, `weekday` ("M" or "Mon"), `day` ("7"), `label` (what a screen reader says), and optional `today` and `marked`. |
| `value` | `string` | required | The chosen day's `key`. |
| `onChange` | `(key: string) => void` | required | Called with the tapped day's `key`. |

**Types:** `StripDay` is `{ key, weekday, day, label, today?, marked? }`.

**Do**
- Pair it with a `Pager` to move between weeks.
- Put today and the dot into words in each `label`: "Monday 7 December, today, 2 due".

**Don't**
- Show more than seven days in one strip: each day would be too narrow to tap.

### Good to know

- **Your screen writes the days**, so the week starts on the day your people expect, in their language.
- **The chosen day** is filled, today has an accent outline, and a marked day has a small dot.
- **A screen reader** hears a list of tabs, and which day is selected.

## MonthGrid

A `MonthGrid` shows a month of days on its own card, a week to a row, to pick one. Use it for a page that shows what is on a day, with that day's list under it.

<!-- example: month-grid -->

```tsx
<MonthGrid title="December 2026" weekdays={['M', 'T', 'W', 'T', 'F', 'S', 'S']} value={day} onChange={setDay}
  onPrevious={showMonthBefore} onNext={showMonthAfter}
  days={month.map((d) => ({
    key: d.iso, day: String(d.dayOfMonth), today: d.isToday, marked: d.due > 0, outside: !d.inMonth,
    label: `${d.long}${d.isToday ? ', today' : ''}${d.due ? `, ${d.due} due` : ''}`,
  }))} />
```

**Your screen writes the days**, as for a `WeekStrip`: whole weeks of them, starting on the day your people expect, with the last days of the month before and the first of the month after marked `outside`.

**How each day looks:**
- The chosen day is a filled circle with a bolder number.
- Today's number is bold and in the accent colour, and its circle is too when it is chosen.
- A `disabled` day is fainter and takes no tap.
- A marked day has a small dot under its number.
- A day outside the month is fainter.

**For screen readers**, each day is a button at least 48 points tall, read as its `label` and marked selected when it is the chosen one. So put today, the dot and the month into words: "Monday 7 December, today, 2 due".

**In larger text**, a date grows to 1.35 times its size, as wide as a seventh of a narrow phone allows. A pressed day fades and gives way a little; with Reduce Motion on it only fades.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The month in words: "December 2026". |
| `weekdays` | `string[]` | required | The heading of each column, in a letter or two. |
| `days` | `MonthDay[]` | required | Each day's `key`, `day` ("7"), `label` (what a screen reader says), and optional `today`, `marked`, `outside` and `disabled`. |
| `value` | `string` | required | The chosen day's `key`. |
| `onChange` | `(key: string) => void` | required | Called with the tapped day's `key`. |
| `onPrevious`, `onNext` | `() => void` | none | Show another month. Leave one out to hide its arrow. |
| `previousLabel`, `nextLabel` | `string` | `'Previous month'`, `'Next month'` | What a screen reader says for each arrow. |

**Types:** `MonthDay` is `{ key, day, label, today?, marked?, outside?, disabled? }`.

**Do** list what is on the chosen day under it. **Don't** put it inside a `Card`: it is one.

## DayPicker

A `DayPicker` is a round toggle for each day of the week, to say which days something happens on. For one day to look at, use a `WeekStrip`.

<!-- example: day-picker -->

```tsx
const [days, setDays] = useState([1, 4]);

<Section title="Water on">
  <DayPicker value={days} onChange={setDays} days={[
    [1, 'M', 'Monday'], [2, 'T', 'Tuesday'], [3, 'W', 'Wednesday'], [4, 'T', 'Thursday'], [5, 'F', 'Friday'], [6, 'S', 'Saturday'], [0, 'S', 'Sunday'],
  ]} />
</Section>
```

- **At least one day stays on.** A tap on the last one does nothing.
- **A chosen day** takes the one chosen look (`useChosen`), as a `Chip` does.
- **A screen reader** hears a checkbox with the day's full name. Each is at least 48 points to tap.
- **In larger text** the circles grow to twice their size. When seven no longer fit in one row they stand in rows of four and three, a little smaller if four would not fit.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `days` | `[T, string, string][]` | required | Each day in the order shown: its value, its letter, and its full name for a screen reader. |
| `value` | `T[]` | required | The chosen days' values. |
| `onChange` | `(value: T[]) => void` | required | Called with the days now chosen, in the order of `days`. |

`T` is any string or number.

**Do** write the days out in words under it when only some are chosen: "Monday and Thursday". **Don't** use it for a choice that may be empty.

## Choosing a date or time

Charlie has no date picker yet (see the [roadmap](../roadmap.md)). Until then, show the value in a `ListRow` and open the phone's own picker from it:

```tsx
<ListRow
  label="When"
  value={when ? formatMoment(when) : 'Now'}
  onPress={openPicker}
/>
```

Follow these rules:

- **A time field shows "Now" until it is changed**, so the common case needs no tap.
- **Write a moment the same way everywhere**: the day, a comma, then the time. "Today, 14:00", "Sun, 20:00", "Tue 24 Nov, 08:30".
- **Use the 24-hour clock** unless your people expect otherwise.
