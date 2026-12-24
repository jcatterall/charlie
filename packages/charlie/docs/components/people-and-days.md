# People and days

These components show who shares something (`Avatar`, `AvatarStack`) and let people pick a day in a week (`WeekStrip`) or a month (`MonthGrid`), or the days of the week something happens on (`DayPicker`), with rules for choosing a date or time.

## Avatar and AvatarStack

An `Avatar` shows a person as their initials on a round patch, and a screen reader reads their name. An `AvatarStack` overlaps several people who share something, such as the members of a shared shopping list, and counts those past its limit.

<!-- example: avatars -->

```tsx
<Avatar name="Ada Okoro" area="sow" />
<AvatarStack named people={[{ name: 'Ada', area: 'sow' }, { name: 'Ben', area: 'water' }, { name: 'Cleo' }, { name: 'Dev' }]} />
```

Initials alone do not tell people who someone is, so write the name wherever the person matters: "Added by Ada". Where there is room, use `named` to write the names beside a stack: "Ada, Ben, Cleo and 1 more". The patch grows with the phone's text size, so its letters are never cut off.

**For screen readers**, neither is a button:
- An `Avatar` is one stop, an image read as the whole name.
- An `AvatarStack` is one stop, read as one sentence of names: "Ada", "Ada and Ben", "Ada, Ben and Cleo", or "Ada, Ben and 2 more" past `max`.

**In a stack**, avatars overlap, each with a ring in the surface colour. People past `max` are counted on a grey patch: "+2".

`initials(name)` returns the letters an avatar draws: the first letter of the name's first two words, in capitals. "Ada Okoro" gives "AO" and "Ben" gives "B".

### Props

**Avatar**

| Prop | Type | Default | Use |
|---|---|---|---|
| `name` | `string` | required | The person's name. Its initials are drawn, and the whole name is read aloud. |
| `area` | `Area` | none | Colours the patch with that area's block colour. Grey without it. |
| `size` | `number` | `40` | The patch's smallest width and height, in points. Below 36 the letters are caption size. |
| `ringed` | `boolean` | none | Draws a ring in the surface colour, for avatars that overlap. |

**AvatarStack**

| Prop | Type | Default | Use |
|---|---|---|---|
| `people` | `Person[]` | required | Each person's `name` and optional `area`. Names must differ, because each is the avatar's key. |
| `max` | `number` | `3` | How many avatars to draw. The rest are counted on one patch ("+2") and read as "and 2 more". |
| `size` | `number` | `32` | Each patch's smallest size, in points. |
| `named` | `boolean` | none | Writes the same sentence of names beside the avatars. |

**Types:** `Person` is `{ name: string; area?: Area }`.

**Do** name people: "Added by Ada". **Don't** write "You" or "Partner" where a name is known, tell people apart by colour alone, or make an avatar a button without a label that says what it opens.

## WeekStrip

A `WeekStrip` shows the seven days of a week side by side, to pick one. Use it for a page that shows one day at a time, such as the tasks due that day.

<!-- example: week-strip -->

```tsx
<WeekStrip value={day} onChange={setDay} days={week.map((d) => ({
  key: d.iso, weekday: d.short, day: String(d.dayOfMonth), today: d.isToday, marked: d.due > 0,
  label: `${d.long}${d.isToday ? ', today' : ''}${d.due ? `, ${d.due} due` : ''}`,
}))} />
```

**Your screen writes the days.** So the week starts on the day your people expect, in their language.

**How each day looks:**
- The chosen day is filled in the primary colour, with a bolder number.
- Today has an accent outline.
- A marked day has a small dot under its number.

**For screen readers**, the strip is a tab list. Each day is a tab at least 56 points tall, marked selected when it is the chosen day. Each day's `label` is what a screen reader says, so it must put the outline and the dot into words: "Monday 7 December, today, 2 due". That way colour and dots are never the only signal.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `days` | `StripDay[]` | required | Each day's `key`, `weekday` ("M" or "Mon"), `day` ("7"), `label` (what a screen reader says), and optional `today` and `marked`. |
| `value` | `string` | required | The chosen day's `key`. |
| `onChange` | `(key: string) => void` | required | Called with the tapped day's `key`. |

**Types:** `StripDay` is `{ key, weekday, day, label, today?, marked? }`.

**Do** pair it with a `Pager` to move between weeks. **Don't** show more than seven days in one strip: each day would be too narrow to tap.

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

Charlie has no date picker yet. A picker needs `@react-native-community/datetimepicker`, a native module, and charlie adds no native dependency without a strong reason (see the [roadmap](../roadmap.md)). Until then, show the value in a `ListRow` and open the phone's own picker from it:

```tsx
<ListRow label="When" value={when ? formatMoment(when) : 'Now'} onPress={openPicker} />
```

Follow these rules:

- **A time field shows "Now" until it is changed**, so the common case needs no tap.
- **Write a moment the same way everywhere**: the day, a comma, then the time. "Today, 14:00", "Sun, 20:00", "Tue 24 Nov, 08:30".
- **Use the 24-hour clock** unless your people expect otherwise.
