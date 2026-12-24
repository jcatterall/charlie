# Inputs

These components let a person type or set a value: text fields, a field that saves on its own, number steppers, a search box, and the message a form shows when something is missing.

| Need | Component |
|---|---|
| Typed text in a form with a Save button | `TextField` |
| Typed text that saves on its own, such as a name in settings | `AutoSaveField` |
| A number changed in steps: "Pots: 3" | `Stepper` for the main figure, `StepperRow` for several small ones |
| Filter a list as you type | `SearchField` |
| Say what a form still needs | `FormError` |
| Bring what it asks for into sight | `Needed` |

## TextField

A box to type in. Its label goes one of two ways:

- **Required**: the `title` sits above the box, so it stays visible once typing starts.
- **Optional**: the title sits inside the box as pale text, with no "Optional" tag.

<!-- example: text-field -->

```tsx
<TextField title="Name" value={name} onChange={setName} />
<TextField title="Height" unit="cm" optional keyboardType="decimal-pad" value={height} onChange={setHeight} />
<TextField title="Email" kind="email" value={email} onChange={setEmail} />
```

The box is at least 52 points high: the surface colour with an `outline` edge. While it is typed in, the edge is 2 points of ink, the text cursor is ink too, and nothing inside moves. Its pale text is the `placeholder` colour. A required field's title is a muted line above the box. A field never shows an example value, because it would read as a real one.

### Kinds

`kind` sets the keyboard and lets the phone fill the field in. Any `kind` also turns autocorrect off.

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

`unit` sits inside the box after the value. A tap anywhere on the box opens the keyboard, not only a tap on the text. The field is one screen-reader stop, named by `label` or by its title and unit ("Weight, kg"). The unit is not a stop of its own. Give `label` when the unit needs words: `label="Length in centimetres"`.

<!-- example: text-field-unit -->

### The return key

The return key says what it does:

- "go" when the field has `onSubmit`.
- "next" when the field has `next`.
- "search" on a `search` field.
- Otherwise "done", which closes the keyboard.

`returnKeyType` overrides all of these. A `multiline` field keeps return for a new line. On iPhone it gets a Done bar above the keyboard that closes it.

### Moving to the next field

To move the keyboard down a form, make a ref with `useFieldRef()`. Give it to the next field as `ref`, and to this field as `next`. The return key then says "next", runs `onSubmit` if there is one, and moves the keyboard to the next field without closing it.

<!-- example: text-field-next -->

```tsx
const depth = useFieldRef();

<TextField title="Width" unit="cm" keyboardType="number-pad" value={width} onChange={setWidth} next={depth} autoFocus />
<TextField ref={depth} title="Depth" unit="cm" keyboardType="number-pad" value={depthCm} onChange={setDepthCm} />
```

A ref also moves the keyboard to a field from code: `depth.current?.focus()`.

`autoFocus` opens the keyboard with the page. Use it only where typing in this field is the page's one job, such as a sheet opened only to name a new list. Never use it where a tile or chip is the main choice.

**Types.** `FieldKind` is the union of the kinds above. `FieldHandle` is `{ focus: () => void }`, what a field's `ref` holds. `useFieldRef()` returns a `RefObject<FieldHandle | null>` to pass as `ref` and `next`.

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

**Do** keep labels to one or two words. **Don't** show an example value, which reads as a real one, or write "(optional)". **Don't** give `autoFocus` to more than one field on a screen.

## AutoSaveField

A `TextField` with no Save button, for a settings page. Use it where each field saves on its own, such as a garden's name. Use a plain `TextField` in a form that has a Save button.

```tsx
<AutoSaveField title="Garden name" initial={garden.name} onSave={(name) => saveGarden({ name })} />
```

It saves the typed words, trimmed, at two moments:

1. When the cursor leaves the field: the keyboard's Done key, or a tap elsewhere.
2. When the field goes away with the keyboard still open, as it does when the page is left.

Words that match the last saved words are not sent again.

If `onSave` returns a promise that rejects, the save is forgotten. The words still in the box are sent again the next time the field is left. Telling the person why it failed is `onSave`'s job, for example with an alert.

When `initial` changes, such as after an edit on another device, the box shows the new value, unless something else has been typed in it. If the field can move to a different garden, give it `key={garden.id}`. Never key it by the value itself: a new key closes the field, which saves half-typed words.

With `required`, an emptied box goes back to the words last saved, and nothing is saved.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | Shown above the box, and the field's spoken name. |
| `initial` | `string` | required | The saved value the box starts with. |
| `onSave` | `(value: string) => unknown` | required | Saves the trimmed words. A promise that rejects means the save failed. |
| `kind` | `FieldKind` | none | What the box holds, as on `TextField`. |
| `required` | `boolean` | none | An emptied box goes back to the words last saved. |

**Do** use it where each field saves on its own. **Don't** use it in a form with a Save button, which saves everything at once.

## FormError

What a form still needs, in a few words, shown above its main button after Save was tapped without it. It has an alert icon, so it never relies on red alone.

It is one screen-reader stop with the alert role. A screen reader says it when it appears or changes: on Android through a polite live region, on iPhone through `announce`.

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
| `keepsRoom` | `boolean` | none | For a sheet as tall as its content. Once shown, the message's room stays when it goes, so quick taps on what is above it all land. |

**Do** say what to do: "Enter a name". **Don't** blame ("You forgot the name") or show raw errors.

## Needed

Goes round the part of a form that `FormError` may ask for, on a form that scrolls. When that part is out of sight, `Needed` closes the keyboard and scrolls to it. When it is in sight, the page and the keyboard stay as they are.

```tsx
const [tries, setTries] = useState(0);

function save() {
  if (!size) return setTries(tries + 1);
  savePot({ size });
}

<Needed asked={size ? 0 : tries}>
  <StepperRow label="Size" value={size ? String(size) : 'Not set'} onMinus={smaller} onPlus={larger} />
</Needed>
```

Count the taps on Save, so a second tap brings the part back. It jumps rather than slides with Reduce Motion on.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `asked` | `number` | required | Each change to another number above 0 brings the part into sight. 0 does nothing. |
| `children` | `ReactNode` | required | The part of the form. |

**Do** put it round only what is missing. **Don't** ask as someone types: ask when Save is tapped.

## Stepper, StepperRow and StepButton

These set a number one step at a time.

- **`Stepper`**: one large figure between a round minus and plus button. Use it for the one number that matters on a form, such as how much water.
- **`StepperRow`**: a label with minus and plus beside its value, on one row. Use it for several small numbers in one form, such as "Pots: 3" and "Every 3 days".
- **`StepButton`**: one minus or plus button on its own, for a control you build yourself.

<!-- example: stepper -->

<!-- example: stepper-names -->

```tsx
<Stepper label="Water" value={String(ml)} unit="ml" less="50 ml less" more="50 ml more"
  onMinus={() => setMl(ml - 50)} onPlus={() => setMl(ml + 50)} />

<StepperRow label="Pots" value={String(pots)} onMinus={() => setPots(pots - 1)} onPlus={() => setPots(pots + 1)} />
<StepperRow label="Every" value={String(days)} unit="days" onMinus={() => setDays(days - 1)} onPlus={() => setDays(days + 1)} />
```

### Stepper

Each button is 56 points, at either end of a track. On a `Screen` with an `area`, the track takes the area's wash.

**Labels.** `label` is required. It names what the stepper sets, in a few words: "Water", "Days between waterings". A screen reader reads:

- the figure as "Water 250 ml";
- the buttons as "Water, less" and "Water, more". They lead with what they change, so they never sound like a direction.

Better still, say what one tap does with `less` and `more`: "50 ml less".

**Holding a button** goes on stepping, about seven times a second, until it is let go. A tap is always one step.

**Announcements.** Each press announces the new figure once it has changed ("Water 300 ml"), so nobody has to swipe back to hear it. A press that changes nothing, such as minus at the lowest value, says nothing. So does a change made somewhere else.

### StepperRow

A label, then minus, the value and plus, on one filled row at least 60 points high. It takes `less` and `more` too, names its buttons the same way ("Every, less"), announces each press, and goes on stepping while a button is held.

### StepButton

A 44-point button. Its tap area reaches 4 points past each edge, so it is 52 points to tap. It draws the phone's own minus and plus symbols.

When nothing beside it says what it changes, give it `amount` ("5m"). The amount is drawn after the sign, in a pill at least 64 points wide, so a pair is two pills of one size whatever their figures.

<!-- example: step-buttons -->

```tsx
<Row gap="sm">
  <StepButton icon="minus" amount="5m" label="5 minutes less" onPress={() => shift(-5)} />
  <StepButton icon="plus" amount="5m" label="5 minutes more" onPress={() => shift(5)} />
</Row>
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
| `repeats` | `boolean` | none | Goes on stepping while it is held. Leave it out where each step is saved at once. |

**Do** step by amounts people need, even if the steps are uneven. Give every `Stepper` a `label`. **Don't** type a "−" character; the buttons draw the phone's own symbols.

## announce and useSayChange

These say an outcome aloud through VoiceOver or TalkBack, when nothing moves the screen reader to it. With no screen reader on, they do nothing.

- **`announce(text)`** says `text` once. On iPhone it waits until the current speech has finished, because the button just tapped is read again first. `FormError` uses it on iPhone.
- **`useSayChange(text)`** is for a control whose press changes a figure shown beside it. Call the function it returns inside the press. If `text` changes within a second, it is announced. A press that changes nothing says nothing, and so does a change from anywhere else. `Stepper` and `StepperRow` use it.

```tsx
const said = `${count} seedlings`;
const pressed = useSayChange(said);

<Text>{said}</Text>
<Button label="Add seedling" size="sm" onPress={() => { pressed(); setCount(count + 1); }} />
```

**Do** announce the result of an action that changes something to one side of the control. **Don't** announce what the screen reader is already moving to, or every keystroke.

## SearchField

A box that filters a list as you type. It has a search symbol, the typed words, and a button that clears them once there are any.

The box is a pill at least 52 points high with an `outline` edge. While it is typed in, the edge is 2 points of ink and the text cursor is ink too. The clear button is drawn 32 points wide and is 48 points to tap. The keyboard's return key says "search", with no capitals and no autocorrect.

<!-- example: search-field -->

```tsx
const [query, setQuery] = useState('');
const shown = plants.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));

<SearchField label="Search plants" value={query} onChange={setQuery} />
{shown.length ? (
  <ListGroup>{shown.map((p) => <GroupRow key={p.id} title={p.name} area="water" onPress={() => open(p.id)} />)}</ListGroup>
) : (
  <Text tone="muted">No plants match</Text>
)}
```

Filter as each letter is typed; there is no Search button. When nothing matches, say so in words under the box ("No plants match") and keep the box, so the words can be changed.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `value` | `string` | required | The typed words. |
| `onChange` | `(v: string) => void` | required | Runs with the new words as they are typed, and with `''` when cleared. |
| `label` | `string` | required | What it searches, shown as the box's pale text and used as its spoken name: "Search plants". |
| `onSubmit` | `() => void` | none | Runs when the keyboard's search key is tapped. |
| `clearLabel` | `string` | `'Clear search'` | What a screen reader says for the clear button. |
| `autoFocus` | `boolean` | none | Opens the keyboard as the box appears. Only on a screen opened to search, such as a Find tab's quick action. |

**Do** name what is searched: "Search plants". **Don't** put a search box over a list short enough to see whole, or clear the words when nothing matches.
