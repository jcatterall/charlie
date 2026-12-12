# Inputs

## TextField

A typed field, labelled one of two ways:

- **Required**: its `title` sits above the box, so it stays when typing starts.
- **Optional**: its title sits inside the box as the placeholder, with no "Optional" tag.

<!-- example: text-field -->

```tsx
<TextField title="Name" value={name} onChange={setName} />
<TextField title="Height" unit="cm" optional keyboardType="decimal-pad" value={height} onChange={setHeight} />
<TextField title="Email" kind="email" value={email} onChange={setEmail} />
```

The box is at least 52 points high, the surface colour with an `outline` edge, and its pale text is the `placeholder` colour. A required field's title is a muted line above the box. A field never shows an example value, which would read as a real one.

`kind` sets the keyboard and lets the phone fill the field in. Any `kind` also turns autocorrect off.

| `kind` | Keyboard and filling in |
|---|---|
| `email` | The email keyboard, no capitals, filled with the phone owner's email. |
| `code` | The number pad, filled with the code from an email or message above the keyboard. |
| `invite` | A code someone shared, typed in capitals and never filled in. |
| `name` | The phone owner's own first name, with capitals at each word. |
| `otherName` | Someone else's name, such as a child's: capitals at each word, never filled in. |
| `password` | Hidden, filled with a saved password. |
| `newPassword` | Hidden, and the phone offers a strong new password. |
| `search` | No capitals, never filled in, and a return key that says "search". |

`unit` sits inside the box after the value, and the whole box opens the keyboard, not only the text in it. The field is one screen-reader stop, named by `label` or by its title and unit ("Weight, kg"); the unit is not a stop of its own. Give `label` when the unit needs words: `label="Length in centimetres"`.

<!-- example: text-field-unit -->

The return key says what it does: "go" with `onSubmit`, "next" with `next`, otherwise "done", which closes the keyboard. A `search` field says "search". `returnKeyType` wins over all of these. A note (`multiline`) keeps return for a new line, and on iPhone gets a Done bar above the keyboard that closes it.

To hand the keyboard down a form, make a ref with `useFieldRef()`, give it to the next field as `ref` and to this one as `next`. The return key then says "next", calls `onSubmit` if there is one, and moves the keyboard to the next field without closing it.

<!-- example: text-field-next -->

```tsx
const pounds = useFieldRef();
<TextField title="Stones" keyboardType="number-pad" value={st} onChange={setSt} next={pounds} autoFocus />
<TextField ref={pounds} title="Pounds" keyboardType="number-pad" value={lb} onChange={setLb} />
```

A ref also moves the keyboard to a field from code: `pounds.current?.focus()`.

`autoFocus` opens the keyboard with the page. Use it only where typing in this field is the page's one job, such as a sheet opened only to type one thing, never where a tile or chip is the main choice.

**Types**: `FieldKind` is the union of the kinds above. `FieldHandle` is `{ focus: () => void }`, what a field's `ref` holds; `useFieldRef()` returns a `RefObject<FieldHandle | null>` to pass as `ref` and `next`.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `value` | `string` | required | The typed text. |
| `onChange` | `(v: string) => void` | required | Called with the new text as it is typed. |
| `title` | `string` | none | The field's label: above the box, or inside it when `optional`. |
| `optional` | `boolean` | none | Shows the title inside the box as the placeholder. |
| `unit` | `string` | none | Sits inside the box after the value, such as "cm". |
| `kind` | `FieldKind` | none | What the box holds, so the phone offers the right keyboard and can fill it in (table above). Turns autocorrect off. |
| `keyboardType` | `'default' \| 'decimal-pad' \| 'number-pad' \| 'email-address' \| 'phone-pad'` | none | The keyboard to show. A `kind` that sets its own keyboard wins. |
| `autoCapitalize` | `'none' \| 'sentences' \| 'words' \| 'characters'` | none | Which letters the keyboard capitalises. A `kind` wins. |
| `placeholder` | `string` | none | Pale text in an empty box. An optional field shows its title there in its place. |
| `label` | `string` | none | What a screen reader says, in place of the title and unit ("Weight in kilograms"). Without a title or label, the placeholder names the field. |
| `multiline` | `boolean` | none | Lets the text run onto more lines. Return makes a new line, and on iPhone a Done bar sits above the keyboard. |
| `maxLength` | `number` | none | The most characters the box takes. |
| `center` | `boolean` | none | Centres the typed text. |
| `onBlur` | `() => void` | none | Called when the field loses focus. |
| `onSubmit` | `() => void` | none | Called when the keyboard's return key is tapped. The return key then says "go". |
| `next` | `RefObject<FieldHandle \| null>` | none | The field the return key moves to, keeping the keyboard open. The return key then says "next". |
| `returnKeyType` | React Native's `returnKeyType`, such as `'done'`, `'go'`, `'next'`, `'search'` or `'send'` | `'go'` with `onSubmit`, `'next'` with `next`, `'search'` for `kind="search"`, otherwise `'done'`; none on a `multiline` field | The word on the keyboard's return key, in place of the one charlie would choose. |
| `autoFocus` | `boolean` | none | Opens the keyboard in this field as soon as it appears. Only where typing here is the page's one job. |
| `ref` | `Ref<FieldHandle>` | none | The field, to move the keyboard to it with `focus()`. Make one with `useFieldRef()`. |

**Do** keep labels to one or two words. **Don't** show an example value, which reads as a real one, or write "(optional)". **Don't** give `autoFocus` to more than one field on a screen.

## AutoSaveField

A `TextField` with no Save button, for a page of settings such as a name. What was typed is saved, trimmed, when the cursor leaves the field (the keyboard's Done key or a tap elsewhere), and when the field goes away with the keyboard still open, as it does when the page is left. Words the same as those last saved are not sent again.

```tsx
<AutoSaveField title="Garden name" initial={garden.name} onSave={(name) => saveGarden({ name })} />
```

When `onSave` returns a promise that rejects, the save is forgotten, so the words still in the box are sent again the next time the field is left. Saying why it failed is `onSave`'s job, for example with an alert.

Give it a `key` that changes when the saved value changes elsewhere (`key={garden.name}`), so the box shows the new value.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | Above the box, and the field's name aloud. |
| `initial` | `string` | required | The saved value the box starts with. |
| `onSave` | `(value: string) => unknown` | required | Saves the trimmed words. A promise that rejects means the save failed. |
| `kind` | `FieldKind` | none | What the box holds, as on `TextField`. |

**Do** use it where each field saves on its own. **Don't** use it in a form with a Save button: the form saves everything at once.

## FormError

What a form still needs, in a few words, above its main button, after Save was tapped without it. It has an alert icon, so it never relies on red alone. It is one screen-reader stop with the alert role, and a screen reader says it when it appears or changes: Android through a polite live region, iPhone through `announce`.

<!-- example: form-error -->

```tsx
<FormError message={error} />
<Button label="Save plant" onPress={save} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string \| null` | none | What the form still needs. Nothing is drawn, and nothing said, while it is empty or `null`. |

**Do** say what to do: "Enter a name". **Don't** blame: "You forgot the name", or show raw errors.

## Stepper, StepperRow and StepButton

`Stepper` is one large number with a round minus and plus button, each 56 points, at the ends of a track. On a `Screen` with an `area` the track takes the area's wash.

`label` is required. It names what the stepper sets, in a few words ("Gap between doses"). The figure is read as "Water 250 ml", and the buttons as "Water, less" and "Water, more", leading with what they change so they never read as a direction. Better still, say what one tap does with `less` and `more`: "50 ml less".

Each press announces the new figure ("Water 300 ml") once it has changed, so nobody has to swipe back to hear it. A press that changes nothing, such as minus at the least, says nothing, and nor does a change made elsewhere.

<!-- example: stepper -->

<!-- example: stepper-names -->

```tsx
<Stepper value={String(ml)} unit="ml" label="Water" less="50 ml less" more="50 ml more" onMinus={() => setMl(ml - 50)} onPlus={() => setMl(ml + 50)} />
<StepperRow label="Every" value="3" unit="days" onMinus={less} onPlus={more} />
```

`StepperRow` is a label with minus and plus beside its value, on one filled row at least 60 points high, for several small numbers in one form. It takes `less` and `more` too, names its buttons the same way ("Every, less") and announces each press.

`StepButton` is the 44-point button on its own, with a tap area reaching 4 points past each edge, so 52 to tap. It draws the phone's own minus and plus symbols. With nothing beside it to say what it changes, give it `amount` ("5m"), drawn after the sign in a pill at least 64 points wide, so a pair is two pills of one size whatever their figures.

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
| `label` | `string` | required | Names what it sets, in a few words. Read with the figure ("Water 250 ml") and, without `less` and `more`, on the buttons ("Water, less"). On a `StepperRow` it is also the row's visible label. |
| `value` | `string` | required | The figure shown, already formatted. |
| `onMinus` | `() => void` | required | Called when minus is tapped. |
| `onPlus` | `() => void` | required | Called when plus is tapped. |
| `unit` | `string` | none | A muted unit after the figure, such as "ml". Read with the figure. |
| `less` | `string` | `` `${label}, less` `` | What a screen reader says for minus: what one tap does, such as "50 ml less". |
| `more` | `string` | `` `${label}, more` `` | What a screen reader says for plus, such as "50 ml more". |

**Types**: `StepNames` is `{ less?: string; more?: string }`, the two optional names above.

**StepButton**

| Prop | Type | Default | Use |
|---|---|---|---|
| `icon` | `'minus' \| 'plus'` | required | Which symbol the button draws. |
| `onPress` | `() => void` | required | Called when the button is tapped. |
| `label` | `string` | required | What a screen reader says: what one tap does, such as "5 minutes less". |
| `amount` | `string` | none | A short figure drawn after the sign, such as "5m", in a pill at least 64 points wide. |

**Do** step by what people need, even unevenly. Give every `Stepper` a `label`. **Don't** type a "−" character; the buttons draw the phone's own symbols.

## announce and useSayChange

Say an outcome through VoiceOver or TalkBack when nothing moves the screen reader to it. With no screen reader on, they do nothing.

- **`announce(text)`** says `text` once. On iPhone it waits until what is being said has finished, because the button just tapped is read again first. `FormError` uses it on iPhone.
- **`useSayChange(text)`** is for a control whose press changes a figure shown beside it. Call the function it returns inside the press. When `text` next changes, within a second, it is announced. A press that changes nothing says nothing, and so does a change that came from anywhere else. `Stepper` and `StepperRow` use it.

```tsx
const said = `${count} plants`;
const pressed = useSayChange(said);
<Button label="Add one" onPress={() => { pressed(); setCount(count + 1); }} />
```

**Do** announce the result of an action that changes something off to one side. **Don't** announce what the screen reader is already moving to, or every keystroke.

## SearchField

A box that filters a list as you type: a search symbol, the words, and a button that clears them once there are any. The box is a pill at least 52 points high with an `outline` edge. The clear button is drawn 32 points wide and is 48 to tap. The keyboard's return key says "search", with no capitals and no autocorrect.

<!-- example: search-field -->

```tsx
const [query, setQuery] = useState('');
const shown = plants.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));

<SearchField label="Search plants" value={query} onChange={setQuery} />
<ListGroup>{shown.map((p) => <GroupRow key={p.id} title={p.name} area="water" onPress={() => open(p.id)} />)}</ListGroup>
```

Filter as each letter is typed; there is no Search button to press. When nothing matches, say so in words under the box ("No plants match") and keep the box, so the words can be changed.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `value` | `string` | required | The typed words. |
| `onChange` | `(v: string) => void` | required | Called with the new words as they are typed, and with `''` when cleared. |
| `label` | `string` | required | What it searches, as the box's pale text and its spoken name: "Search plants". |
| `onSubmit` | `() => void` | none | Called when the keyboard's search key is tapped. |
| `clearLabel` | `string` | `'Clear search'` | What a screen reader says for the clear button. |
| `autoFocus` | `boolean` | none | Raise the keyboard as the box appears. Only on a screen opened to search, such as a Find tab's quick action. |

**Do** name what is searched: "Search plants". **Don't** put a search box over a list short enough to see whole, or clear the words when the list is empty.
