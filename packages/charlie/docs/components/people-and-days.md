# People and days

These components show who shares something (`Avatar`, `AvatarStack`) and let people pick a day in a week (`WeekStrip`), with rules for choosing a date or time.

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
