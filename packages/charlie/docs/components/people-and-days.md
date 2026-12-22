# People and days

These components show who shares something (`Avatar`, `AvatarStack`) and let people pick a day in a week (`WeekStrip`), with rules for choosing a date or time.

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

## Choosing a date or time

Charlie has no date picker yet. A picker needs `@react-native-community/datetimepicker`, a native module, and charlie adds no native dependency without a strong reason (see the [roadmap](../roadmap.md)). Until then, show the value in a `ListRow` and open the phone's own picker from it:

```tsx
<ListRow label="When" value={when ? formatMoment(when) : 'Now'} onPress={openPicker} />
```

Follow these rules:

- **A time field shows "Now" until it is changed**, so the common case needs no tap.
- **Write a moment the same way everywhere**: the day, a comma, then the time. "Today, 14:00", "Sun, 20:00", "Tue 24 Nov, 08:30".
- **Use the 24-hour clock** unless your people expect otherwise.
