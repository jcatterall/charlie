# Inputs

Type or set a value: text fields, number steppers, a search box, and the message a form shows when something is missing.

Not sure which? See [Which one to use](#which-one-to-use).

## TextField

A box to type in. A required field's `title` sits above the box; an `optional` one's sits inside it.

<!-- example: text-field -->

```tsx
<TextField title="Name" value={name} onChange={setName} />
<TextField
  title="Note"
  optional
  multiline
  value={note}
  onChange={setNote}
/>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `value` | `string` | required | The typed text. |
| `onChange` | `(v: string) => void` | required | Runs with the new text as it is typed. |
| `title` | `string` | none | The field's label: above the box, or inside it when `optional`. |
| `optional` | `boolean` | none | Shows the title inside the box as pale text. |
| `unit` | `string` | none | Sits inside the box after the value, such as "cm". |
| `kind` | `FieldKind` | none | What the box holds, so the phone offers the right keyboard and can fill it in (see Kinds). Turns autocorrect off. |
| `keyboardType` | `'default' \| 'decimal-pad' \| 'number-pad' \| 'email-address' \| 'phone-pad'` | none | The keyboard to show. A `kind` that sets its own keyboard wins. |
| `autoCapitalize` | `'none' \| 'sentences' \| 'words' \| 'characters'` | none | Which letters the keyboard capitalises. A `kind` wins. |
| `placeholder` | `string` | none | Pale text in an empty box. An optional field shows its title there instead. |
| `label` | `string` | none | What a screen reader says, in place of the title and unit ("Weight in kilograms"). With no title or label, the placeholder names the field. |
| `multiline` | `boolean` | none | Lets the text run onto more lines. Return makes a new line, and on iPhone a Done bar sits above the keyboard. |
| `maxLength` | `number` | none | The most characters the box takes. |
| `center` | `boolean` | none | Centres the typed text. |
| `onBlur` | `() => void` | none | Runs when the field loses focus. |
| `onSubmit` | `() => void` | none | Runs when the keyboard's return key is tapped. The return key then says "go". |
| `next` | `RefObject<FieldHandle \| null>` | none | The field the return key moves to, keeping the keyboard open. The return key then says "next". |
| `returnKeyType` | React Native's `returnKeyType`, such as `'done'`, `'go'`, `'next'`, `'search'` or `'send'` | `'go'` with `onSubmit`, `'next'` with `next`, `'search'` for `kind="search"`, otherwise `'done'`; none on a `multiline` field | The word on the return key, in place of the one charlie chooses. |
| `autoFocus` | `boolean` | none | Opens the keyboard in this field as soon as it appears. Only where typing here is the page's one job. |
| `ref` | `Ref<FieldHandle>` | none | The field, so code can move the keyboard to it with `focus()`. Make one with `useFieldRef()`. |

**Do**
- Keep labels to one or two words.
- Use `autoFocus` only where typing in this field is the page's one job.

**Don't**
- Show an example value, which reads as a real one, or write "(optional)".
- Give `autoFocus` to more than one field on a screen.

### Kinds

`kind` sets the keyboard and lets the phone fill the field in.

| `kind` | Keyboard and filling in |
|---|---|
| `email` | The email keyboard, no capitals, filled with the phone owner's email. |
| `code` | The number pad, filled with the code from an email or message, offered above the keyboard. |
| `invite` | A code someone shared, typed in capitals and never filled in. |
| `name` | The phone owner's own first name, with a capital at each word. |
| `otherName` | Someone else's name, such as a friend's: a capital at each word, never filled in. |
| `password` | Hidden, filled with a saved password. |
| `newPassword` | Hidden, and the phone offers a strong new password. |
| `search` | No capitals, never filled in, and a return key that says "search". |

### Units

`unit` sits inside the box after the value. A screen reader hears it with the title: "Weight, kg". Give `label` when the unit needs words: `label="Length in centimetres"`.

<!-- example: text-field-unit -->

### Moving to the next field

Make a ref with `useFieldRef()`. Give it to the next field as `ref`, and to this field as `next`.

<!-- example: text-field-next -->

```tsx
const depth = useFieldRef();

<TextField
  title="Width"
  unit="cm"
  keyboardType="number-pad"
  value={width}
  onChange={setWidth}
  next={depth}
/>
<TextField
  ref={depth}
  title="Depth"
  unit="cm"
  keyboardType="number-pad"
  value={depthCm}
  onChange={setDepthCm}
/>
```

### Good to know

- **The return key** says what it does: "go", "next", "search" or "done". `returnKeyType` overrides it.
- **With both `next` and `onSubmit`**, the return key runs `onSubmit`, then moves on.
- **A `multiline` field** keeps return for a new line. On iPhone, a Done bar closes the keyboard.
- **To move the keyboard from code**, call `depth.current?.focus()`.

**Types:** `FieldKind` is the union of the kinds above. `FieldHandle` is `{ focus: () => void }`. `useFieldRef()` returns a `RefObject<FieldHandle | null>`.

## AutoSaveField

A `TextField` with no Save button, for a settings page where each field saves on its own.

<!-- example: auto-save-field -->

```tsx
<AutoSaveField
  key={garden.name}
  title="Garden name"
  initial={garden.name}
  onSave={(name) => saveGarden({ name })}
/>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | Shown above the box, and the field's spoken name. |
| `initial` | `string` | required | The saved value the box starts with. |
| `onSave` | `(value: string) => unknown` | required | Saves the trimmed words, or `''` when the box was cleared. A promise that rejects means the save failed. |
| `kind` | `FieldKind` | none | What the box holds, as on `TextField`. |

**Do**
- Give it a `key` that changes with the saved value, so the box shows a change made elsewhere.
- Tell the person when a save fails, inside `onSave`.

**Don't**
- Use it in a form with a Save button, which saves everything at once.

### Good to know

- **When it saves**: when the cursor leaves the field, or when the page is left with the keyboard open.
- **Unchanged words** are not sent again.
- **A failed save**: if `onSave`'s promise rejects, the words stay in the box. They are sent again the next time the field is left.

## FormError

What a form still needs, in a few words, shown above its main button after Save was tapped without it.

<!-- example: form-error -->

```tsx
const [error, setError] = useState<string | null>(null);

function save() {
  if (!name.trim()) return setError('Enter a name');
  savePlant({ name });
}

<FormError message={error} />
<Button label="Save plant" onPress={save} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string \| null` | none | What the form still needs. While it is empty or `null`, nothing is drawn or said. |

**Do**
- Say what to do: "Enter a name".

**Don't**
- Blame ("You forgot the name") or show raw errors.

### Good to know

It has an alert icon, so it never relies on red alone. A screen reader says it when it appears or changes.

## Stepper, StepperRow and StepButton

Set a number one step at a time: `Stepper` for a form's main number, `StepperRow` for several small ones, and `StepButton` for a control you build yourself.

<!-- example: stepper -->

```tsx
<Stepper
  label="Water"
  value={String(ml)}
  unit="ml"
  less="50 ml less"
  more="50 ml more"
  onMinus={() => setMl(ml - 50)}
  onPlus={() => setMl(ml + 50)}
/>
<StepperRow
  label="Pots"
  value={String(pots)}
  onMinus={() => setPots(pots - 1)}
  onPlus={() => setPots(pots + 1)}
/>
```

### Props

**Stepper** and **StepperRow** take the same props.

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | Names what it sets, in a few words. Read with the figure ("Water 250 ml"), and on the buttons when there is no `less` or `more` ("Water, less"). On a `StepperRow` it is also the visible label. |
| `value` | `string` | required | The figure shown, already formatted. |
| `onMinus` | `() => void` | required | Runs when minus is tapped. |
| `onPlus` | `() => void` | required | Runs when plus is tapped. |
| `unit` | `string` | none | A muted unit after the figure, such as "ml". Read with the figure. |
| `less` | `string` | `` `${label}, less` `` | What a screen reader says for minus: what one tap does, such as "50 ml less". |
| `more` | `string` | `` `${label}, more` `` | What a screen reader says for plus, such as "50 ml more". |

**Types.** `StepNames` is `{ less?: string; more?: string }`, the two optional names above.

**StepButton**

| Prop | Type | Default | Use |
|---|---|---|---|
| `icon` | `'minus' \| 'plus'` | required | Which symbol the button draws. |
| `onPress` | `() => void` | required | Runs when the button is tapped. |
| `label` | `string` | required | What a screen reader says: what one tap does, such as "5 minutes less". |
| `amount` | `string` | none | A short figure drawn after the sign, such as "5m", in a pill at least 64 points wide. |

**Do**
- Step by amounts people need, even if the steps are uneven.
- Say what one tap does with `less` and `more`: "50 ml less".

**Don't**
- Type a "−" character; the buttons draw the phone's own symbols.

<!-- example: stepper-names -->

### StepButton

Give it `amount` when nothing beside it says what it changes.

<!-- example: step-buttons -->

```tsx
<Row gap="sm">
  <StepButton
    icon="minus"
    amount="5m"
    label="5 minutes less"
    onPress={() => shift(-5)}
  />
  <StepButton
    icon="plus"
    amount="5m"
    label="5 minutes more"
    onPress={() => shift(5)}
  />
</Row>
```

### Good to know

- **A press on a `Stepper` or `StepperRow`** is announced once the figure has changed: "Water 300 ml". A press that changes nothing says nothing.
- **A `StepButton`** announces nothing itself. Use [`useSayChange`](#announce-and-usesaychange) with it.
- **In an area**: on a `Screen` with an [area](../areas-and-shapes.md), a `Stepper`'s track takes that area's colour.
- **Tap areas**: a `Stepper`'s buttons are 56 points, and a `StepButton` is 52.

## SearchField

A box that filters a list as you type, with a button that clears it.

<!-- example: search-field -->

```tsx
const [query, setQuery] = useState('');
const words = query.toLowerCase();
const shown = plants.filter((p) =>
  p.name.toLowerCase().includes(words));

<SearchField
  label="Search plants"
  value={query}
  onChange={setQuery}
/>
{shown.length ? (
  <PlantList plants={shown} />
) : (
  <Text tone="muted">No plants match</Text>
)}
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `value` | `string` | required | The typed words. |
| `onChange` | `(v: string) => void` | required | Runs with the new words as they are typed, and with `''` when cleared. |
| `label` | `string` | required | What it searches, shown as the box's pale text and used as its spoken name: "Search plants". |
| `onSubmit` | `() => void` | none | Runs when the keyboard's search key is tapped. |
| `clearLabel` | `string` | `'Clear search'` | What a screen reader says for the clear button. |
| `autoFocus` | `boolean` | none | Opens the keyboard as the box appears. Only on a screen opened to search, such as a Find tab's quick action. |

**Do**
- Name what is searched: "Search plants".
- Filter as each letter is typed.
- Say when nothing matches, and keep the box so the words can be changed.

**Don't**
- Put a search box over a list short enough to see whole.
- Clear the words when nothing matches.

## announce and useSayChange

These say an outcome aloud through VoiceOver or TalkBack. With no screen reader on, they do nothing.

- **`announce(text)`** says `text` once. On iPhone it waits for the current speech to finish.
- **`useSayChange(text)`** is for a control that changes a figure beside it. Call the function it returns inside the press. `text` is announced if it changes within a second.

```tsx
const said = `${count} seedlings`;
const pressed = useSayChange(said);

const add = () => {
  pressed();
  setCount(count + 1);
};

<Text>{said}</Text>
<Button label="Add seedling" size="sm" onPress={add} />
```

**Do**
- Announce a result that shows somewhere other than the control.

**Don't**
- Announce what the screen reader is already moving to, or every keystroke.
- Add it to a `Stepper`, `StepperRow` or `FormError`, which already speak.

## Which one to use

| Need | Component |
|---|---|
| Typed text in a form with a Save button | `TextField` |
| Typed text that saves on its own, such as a name in settings | `AutoSaveField` |
| A number changed in steps: "Pots: 3" | `Stepper` for the main figure, `StepperRow` for several small ones |
| Filter a list as you type | `SearchField` |
| Say what a form still needs | `FormError` |
