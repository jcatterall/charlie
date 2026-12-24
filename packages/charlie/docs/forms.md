# Forms

Use this page to build a form: its order from top to bottom, its defaults, labels, choices, saving and deleting. Every form in an app has the same shape, so someone who has used one knows them all. The components are on [Inputs](components/inputs.md), [Choices](components/choices.md) and [Pages and sheets](components/pages-and-sheets.md).

## The shape of a form

From top to bottom:

1. **`SheetHeader`**, with a one- or two-word title and its close button: "Watering", or "Edit watering" when editing.
2. **The one choice that matters**, large: `Tile`s or a `Stepper`.
3. **Optional details**, as `Chip`s in `Section`s. Optional means the form can be saved without touching them.
4. **When, then a note**, close together.
5. **One primary `Button`**, named for what it does ("Save watering"), with `FormError` above it.
6. **When editing only**, a quiet `danger` button under it: "Delete entry".

<!-- example: pattern-form -->

```tsx
<Screen sheet area="water">
  <SheetHeader title="Watering" subtitle="Last: 250 ml, 08:10" onClose={close} />
  <Stepper label="Water" value={String(ml)} unit="ml" onMinus={() => setMl(ml - 50)} onPlus={() => setMl(ml + 50)} />
  <Section title="From">
    <ChipGroup>
      {SOURCES.map((s) => <Chip key={s} label={s} selected={source === s} onPress={() => setSource(s)} />)}
    </ChipGroup>
  </Section>
  <Stack gap="xs">
    <ListRow label="When" value={when ? formatMoment(when) : 'Now'} onPress={pickWhen} />
    <TextField title="Note" optional multiline value={note} onChange={setNote} />
  </Stack>
  <FormError message={error} />
  <Button label="Save watering" onPress={save} />
</Screen>
```

Use a `sheet` for a form short enough to fit on screen. Use a `modal` for a longer one: its header and main button are pinned, so both stay on screen while it scrolls.

## Defaults

The common case should take three steps: open, tap, save.

- **The time is "Now"** until it is changed.
- **A figure starts at the last one used**, or the usual one.
- **A choice between kinds starts on the last kind used.** A choice that must be made on purpose starts with nothing chosen.
- **A stepper steps by what people need**, even unevenly: 50 ml at a time, then 100 ml above 500.

**Do** choose the default most people would choose. **Don't** preselect anything that would be wrong to save by accident.

## Labels

| Field | Label | Example |
|---|---|---|
| Required | Above the box, so it stays when typing starts | "Name" |
| Optional | Inside the box, with no "Optional" tag | "Note" |
| A unit | Inside the box, after the value | "cm" |
| A picker | A filled row showing its value | "When, Now" |

```tsx
<TextField title="Name" value={name} onChange={setName} kind="name" />
<TextField title="Height" unit="cm" optional keyboardType="decimal-pad" value={height} onChange={setHeight} />
```

- **One or two words.** The required field keeps its label even when the sheet's title names the same thing.
- **No example values.** A grey "e.g. 250" reads as a real 250.
- **Tell the phone what the box holds** with `kind`, so it offers the right keyboard and can fill the box in.

**Do** label the field with the noun: "Name". **Don't** write "Please enter a name", "(optional)" or "*".

## Choosing

Pick the control by how many options there are. Use the same control for the same kind of choice everywhere.

| Options | Control |
|---|---|
| The one choice that matters, two to four options | `Tile` with `selected` |
| A few short options | `Chip` in a `ChipGroup` |
| Two to four views of one thing | `Segmented` |
| A longer list, one answer | `ChoiceList` |
| A number | `Stepper`; `StepperRow` for several small ones |
| A few common values, plus anything else | Chips, with one more chip that opens the full control |
| On or off, acting at once | `SwitchRow`, in settings; never in a form that has Save |
| A colour or a picture for something the person makes | `AreaPicker`, `ShapePicker` |
| A day this week | `WeekStrip` |
| A day in a month | `MonthGrid` |
| The days of the week something happens on | `DayPicker` |

For example, "Seed" or "Plant" at the top of a new-plant form is two `Tile`s. "Tap", "Rainwater" or "Pond" is a `ChipGroup`. "7 days" or "30 days" over a chart is `Segmented`.

A chosen option is filled, outlined and announced as selected, so the choice never depends on colour alone.

## Saving

- **Save is always enabled.** A disabled button gives no reason. Tapped with something missing, the form stays open and `FormError` above the button says what to do, in a few words: "Enter a name", "Choose seed or plant". On a form that scrolls, put `Needed` round what it may ask for, so that part is brought into sight.
- **Save, close, then say what happened** in a toast with Undo.
- **If the save fails, stay open** with everything in place, and say "Could not save".
- **Close through one helper** that knows where to go when nothing is behind the form, as when it was opened from a link.

```tsx
async function save() {
  if (!name.trim()) return setError('Enter a name');
  try {
    const plant = await savePlant({ name: name.trim(), note });
    close();
    toast({ message: `${plant.name} saved`, area: 'sow', undo: () => deletePlant(plant.id) });
  } catch {
    setError('Could not save');
  }
}
```

**Do** check on Save, and name the first thing that is missing. **Don't** disable Save, turn fields red as they are typed, or clear the form on an error.

A single field with no form around it, such as a garden's name on a settings page, needs no Save button. Use `AutoSaveField`, which saves when the person leaves the field.

```tsx
<AutoSaveField title="Garden name" initial={garden.name} onSave={(name) => renameGarden(name)} />
```

## Deleting

A delete inside a form asks first, in a sheet, because the form is about to close and the thing is about to go. The question says what will happen and names the action. A toast then confirms it.

```tsx
const [ask, sheet] = useConfirm();

async function remove() {
  if (!(await ask({ title: 'Delete this plant?', message: 'Its history is deleted too. This cannot be undone.', confirm: 'Delete plant' }))) return;
  await deletePlant(id);
  close();
  toast({ message: 'Plant deleted' });
}
```

Removing a row from a list by swiping asks nothing. The row goes, and the toast offers Undo.

## Searching

`SearchField` filters as each letter is typed, with no Search button. When nothing matches, keep the box on screen and say so under it: "No plants match".
