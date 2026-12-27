# Forms

Every form has the same shape, so someone who has used one knows them all.

The components are on [Inputs](components/inputs.md), [Choices](components/choices.md) and [Pages and sheets](components/pages-and-sheets.md).

## The shape of a form

From top to bottom:

1. **`SheetHeader`**, with a short title and a close button: "Watering", or "Edit watering" when editing.
2. **The one choice that matters**, large: `Tile`s or a `Stepper`.
3. **Optional details**, as `Chip`s in `Section`s. The form saves without them.
4. **When, then a note**, close together.
5. **One primary `Button`**, named for what it does ("Save watering"), with `FormError` above it.
6. **When editing only**, a quiet `danger` button under it: "Delete entry".

<!-- example: pattern-form -->

```tsx
<Screen sheet area="water">
  <SheetHeader
    title="Watering"
    subtitle="Last: 250 ml, 08:10"
    onClose={close}
  />
  <Stepper
    label="Water"
    value={String(ml)}
    unit="ml"
    onMinus={() => setMl(ml - 50)}
    onPlus={() => setMl(ml + 50)}
  />
  <Section title="From">
    <ChipGroup>
      {SOURCES.map((s) => (
        <Chip
          key={s}
          label={s}
          selected={source === s}
          onPress={() => setSource(s)}
        />
      ))}
    </ChipGroup>
  </Section>
  <Stack gap="xs">
    <ListRow
      label="When"
      value={when ? formatMoment(when) : 'Now'}
      onPress={pickWhen}
    />
    <TextField
      title="Note"
      optional
      multiline
      value={note}
      onChange={setNote}
    />
  </Stack>
  <FormError message={error} />
  <Button label="Save watering" onPress={save} />
</Screen>
```

A form that fits on screen is a `sheet`. A longer one is a `modal`, which pins its header and main button as it scrolls.

## Defaults

The common case takes three steps: open, tap, save.

- **The time is "Now"** until it is changed.
- **A figure or a kind starts at the last one used**, or the usual one.
- **A choice to make on purpose** starts with nothing chosen.
- **A stepper steps by what people need**, even unevenly: 50 ml at a time, then 100 ml above 500.
- **Never preselect** what would be wrong to save by accident.

## Labels

| Field | Label | Example |
|---|---|---|
| Required | Above the box, so it stays when typing starts | "Name" |
| Optional | Inside the box, with no "Optional" tag | "Note" |
| A unit | Inside the box, after the value | "cm" |
| A picker | A filled row showing its value | "When, Now" |

```tsx
<TextField
  title="Name"
  value={name}
  onChange={setName}
  kind="name"
/>
<TextField
  title="Height"
  unit="cm"
  optional
  keyboardType="decimal-pad"
  value={height}
  onChange={setHeight}
/>
```

- **One or two words.** A required field keeps its label, even when the sheet's title says the same.
- **No example values.** A grey "e.g. 250" reads as a real 250.
- **Tell the phone what the box holds** with `kind`, so it offers the right keyboard and can fill it in.
- **Just the noun**: "Name", never "Please enter a name", "(optional)" or "*".

## Choosing

Count the options, then pick the control. The same kind of choice gets the same control everywhere.

| Options | Control | Example |
|---|---|---|
| The one choice that matters, two to four options | `Tile` with `selected` | "Seed" or "Plant" |
| A few short options | `Chip` in a `ChipGroup` | "Tap", "Rainwater", "Pond" |
| Two to four views of one thing | `Segmented` | "7 days" or "30 days" |
| A longer list, one answer | `ChoiceList` | |
| A number | `Stepper`; `StepperRow` for several small ones | |
| A few common values, plus anything else | Chips, with one more that opens the full control | |
| On or off, acting at once | `SwitchRow`, in settings; never in a form that has Save | |
| A day this week | `WeekStrip` | |
| A day in a month | `MonthGrid` | |
| The days of the week something happens on | `DayPicker` | |
| A colour or a picture for something the person makes | `AreaPicker`, `ShapePicker` | |

A chosen option is filled, outlined and announced as selected, so it never depends on colour alone.

## Saving

- **Save is always enabled.** A disabled button gives no reason. Instead, the form stays open and `FormError` says what to do: "Enter a name", "Choose seed or plant". On a form that scrolls, put `Needed` round what it may ask for, so that part is brought into sight.
- **Save, close, then say what happened** in a toast with Undo.
- **If the save fails, stay open** with everything in place, and say "Could not save".
- **Close through one helper**, which knows where to go when a link opened the form and nothing is behind it.

```tsx
async function save() {
  if (!name.trim()) return setError('Enter a name');
  try {
    const plant = await savePlant({ name: name.trim(), note });
    close();
    toast({
      message: `${plant.name} saved`,
      area: 'sow',
      undo: () => deletePlant(plant.id),
    });
  } catch {
    setError('Could not save');
  }
}
```

**Do**
- Check on Save, and name the first thing missing.

**Don't**
- Disable Save, turn fields red during typing, or clear the form on an error.

A single field on its own, such as a garden's name in settings, needs no Save button. `AutoSaveField` saves when the person leaves it.

```tsx
<AutoSaveField
  title="Garden name"
  initial={garden.name}
  onSave={(name) => renameGarden(name)}
/>
```

## Deleting

A delete inside a form asks first, in a sheet. The question says what will happen, its button names the action, and a toast confirms it.

```tsx
const [ask, sheet] = useConfirm();

async function remove() {
  if (
    !(await ask({
      title: 'Delete this plant?',
      message: 'Its history is deleted too. This cannot be undone.',
      confirm: 'Delete plant',
    }))
  )
    return;
  await deletePlant(id);
  close();
  toast({ message: 'Plant deleted' });
}
```

Swiping a row out of a list asks nothing. The row goes, and the toast offers Undo.

## Searching

`SearchField` filters with each letter, with no Search button. When nothing matches, keep the box and say so under it: "No plants match".
