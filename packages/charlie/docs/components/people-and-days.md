# People and days

## Avatar and AvatarStack

A person, as their initials on a round patch, read aloud as their name. `AvatarStack` overlaps the people who share something and counts those past its limit.

<!-- example: avatars -->

```tsx
<Avatar name="Ada Okoro" area="sow" />
<AvatarStack named people={[{ name: 'Ada', area: 'sow' }, { name: 'Ben', area: 'water' }, { name: 'Cleo' }, { name: 'Dev' }]} />
```

An avatar is a signpost, not a portrait: initials alone are a code, so write the name wherever the person matters ("by Ada"). `named` writes the names beside a stack ("Ada, Ben, Cleo and 1 more"), which is the form to prefer where there is room. The patch grows with the phone's text size, so its letters are never cut.

An `Avatar` is one screen-reader stop, an image read as the whole name. An `AvatarStack` is one stop too, read as one sentence of names: "Ada", "Ada and Ben", "Ada, Ben and Cleo", or "Ada, Ben and 2 more" past `max`. Avatars in a stack overlap, each with a ring in the surface colour, and those past `max` are counted on a grey patch ("+2"). Neither is a button.

`initials(name)` gives the letters an avatar draws: the first letter of the name's first two words, in capitals. "Ada Okoro" is "AO" and "Ben" is "B".

### Props

**Avatar**

| Prop | Type | Default | Use |
|---|---|---|---|
| `name` | `string` | required | The person's name. Its `initials` are drawn, and the whole name is read aloud. |
| `area` | `Area` | none | The patch takes that area's block. Without it, grey. |
| `size` | `number` | `40` | The patch's least width and height in points. Below 36 the letters are caption size. |
| `ringed` | `boolean` | none | A ring in the surface colour, for avatars that overlap. |

**AvatarStack**

| Prop | Type | Default | Use |
|---|---|---|---|
| `people` | `Person[]` | required | Each person's `name` and optional `area`. Names must differ: each is the avatar's key. |
| `max` | `number` | `3` | How many avatars to draw. The rest are counted on one patch ("+2") and named as "and 2 more". |
| `size` | `number` | `32` | Each patch's least size. |
| `named` | `boolean` | none | Writes the same sentence of names beside the avatars. |

**Types:** `Person` is `{ name: string; area?: Area }`.

**Do** name people: "by Ada". **Don't** write "You" or "Partner" where a name is known, tell people apart by colour alone, or make an avatar a button without a label that says what it opens.

## WeekStrip

A week of days to choose from, side by side. The chosen day is filled and bolder; today is outlined; a marked day has a dot.

<!-- example: week-strip -->

```tsx
<WeekStrip value={day} onChange={setDay} days={week.map((d) => ({
  key: d.iso, weekday: d.short, day: String(d.dayOfMonth), today: d.isToday, marked: d.due > 0,
  label: `${d.long}${d.isToday ? ', today' : ''}${d.due ? `, ${d.due} due` : ''}`,
}))} />
```

The screen gives the days already written, so the week starts on whichever day the app's people expect and uses their language. Each day's `label` is what a screen reader says, and it must put the dot and the outline into words: "Monday 7 December, today, 2 due".

The strip is a tab list, and each day is a tab at least 56 points tall, marked selected when it is the chosen day. The chosen day is filled in the primary colour with a bolder number; today has an accent outline; a marked day has a small dot under its number. None of these is the only signal, because `label` says each in words.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `days` | `StripDay[]` | required | Each day's `key`, `weekday` ("M" or "Mon"), `day` ("7"), `label` (what a screen reader says), and optional `today` and `marked`. |
| `value` | `string` | required | The chosen day's `key`. |
| `onChange` | `(key: string) => void` | required | Called with the tapped day's `key`. |

**Types:** `StripDay` is `{ key, weekday, day, label, today?, marked? }`.

**Do** pair it with a `Pager` to move between weeks. **Don't** show more than seven days in one strip: each day would be too narrow to tap.

## Choosing a date or time

Charlie has no date picker yet. It needs `@react-native-community/datetimepicker`, a native module, and charlie adds no native dependency without a strong reason (see the [roadmap](../roadmap.md)). Until then, open the phone's own picker from a `ListRow` that shows the value, and follow these rules:

- A time field shows "Now" until it is changed, so the common case needs no tap.
- Write a moment one way everywhere: the day, a comma, then the time. "Today, 14:00", "Sun, 20:00", "Tue 24 Nov, 08:30".
- Use the 24-hour clock unless the app's people expect otherwise.

```tsx
<ListRow label="When" value={when ? formatMoment(when) : 'Now'} onPress={openPicker} />
```
