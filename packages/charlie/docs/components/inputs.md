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

`kind` sets the keyboard and lets the phone fill the field in: `email`, `code` (an emailed sign-in code), `invite` (a code someone shared, in capitals), `name` (the phone owner's own), `otherName` (someone else's, such as a child's: never filled in and never autocorrected), `password`, `newPassword`, `search`.

`unit` sits inside the box after the value, and the whole box opens the keyboard. The field is one screen-reader stop, named by `label` or by its title and unit ("Weight, kg"), so give `label` when the unit needs words: `label="Length in centimetres"`.

The return key says what it does: "go" with `onSubmit`, "next" with `next`, otherwise "done", which closes the keyboard. A note (`multiline`) keeps return for a new line, and on iPhone gets a Done bar above the keyboard instead.

```tsx
const pounds = useFieldRef();
<TextField title="Stones" keyboardType="number-pad" value={st} onChange={setSt} next={pounds} autoFocus />
<TextField ref={pounds} title="Pounds" keyboardType="number-pad" value={lb} onChange={setLb} />
```

`autoFocus` opens the keyboard with the page. Use it only where typing in this field is the page's one job.

In a form of several fields, `returnKeyType="next"` with a `ref` on the next field moves the keyboard down the form. `autoFocus` opens the keyboard at once, for a sheet opened only to type in one thing.

```tsx
const note = useRef<TextInputInstance>(null);

<TextField title="Name" value={name} onChange={setName} autoFocus returnKeyType="next" onSubmit={() => note.current?.focus()} />
<TextField ref={note} title="Note" optional value={text} onChange={setText} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `value` | `string` | required | The typed text. |
| `onChange` | `(v: string) => void` | required | Called with the new text as it is typed. |
| `title` | `string` | none | The field's label: above the box, or inside it when `optional`. |
| `optional` | `boolean` | none | Shows the title inside the box as the placeholder. |
| `unit` | `string` | none | Sits inside the box after the value, such as "cm". |
| `kind` | `FieldKind` | none | What the box holds, so the phone offers the right keyboard and can fill it in. |
| `keyboardType` | `'default' \| 'decimal-pad' \| 'number-pad' \| 'email-address' \| 'phone-pad'` | none | The keyboard to show. A `kind` that sets its own keyboard wins. |
| `autoCapitalize` | `'none' \| 'sentences' \| 'words' \| 'characters'` | none | Which letters the keyboard capitalises. A `kind` wins. |
| `placeholder` | `string` | none | Pale text in an empty box. An optional field shows its title there in its place. |
| `label` | `string` | none | What a screen reader says, in place of the title and unit ("Weight in kilograms"). |
| `multiline` | `boolean` | none | Lets the text run onto more lines. |
| `maxLength` | `number` | none | The most characters the box takes. |
| `center` | `boolean` | none | Centres the typed text. |
| `onBlur` | `() => void` | none | Called when the field loses focus. |
| `onSubmit` | `() => void` | none | Called when the keyboard's return key is tapped. |
| `next` | `RefObject<FieldHandle \| null>` | none | The field the return key moves to, keeping the keyboard open. |
| `returnKeyType` | `'done' \| 'go' \| 'next' \| 'search' \| 'send'` and the phone's others | `'go'` with `onSubmit`, `'next'` with `next`, otherwise `'done'` | The word on the keyboard's return key. It wins over a `kind`. |
| `autoFocus` | `boolean` | none | Opens the keyboard in this field as soon as it appears. |
| `ref` | `Ref<FieldHandle>` | none | The field, to move the keyboard to it with `focus()`. Make one with `useFieldRef()`. |

**Do** keep labels to one or two words. **Don't** show an example value, which reads as a real one, or write "(optional)". **Don't** give `autoFocus` to more than one field on a screen.

## FormError

What a form still needs, in a few words, above its main button, after Save was tapped without it. It has an alert icon, so it never relies on red alone, and a screen reader says it when it appears or changes, on iPhone as well as Android.

```tsx
<FormError message={error} />
<Button label="Save plant" onPress={save} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string \| null` | none | What the form still needs. Nothing is drawn while it is empty. |

**Do** say what to do: "Enter a name". **Don't** blame: "You forgot the name", or show raw errors.

## Stepper, StepperRow and StepButton

`Stepper` is one large number with minus and plus at the ends of a track. On a `Screen` with an `area` the track takes the area's wash. `label` names what it changes, in a few words, and is required: the figure is read as "Water 250 ml", and the buttons as "Water, less" and "Water, more". Better still, say what one tap does with `less` and `more`: "50 ml less". Each press announces the new figure, so nobody has to swipe back to hear it.

<!-- example: stepper -->

```tsx
<Stepper value={String(ml)} unit="ml" label="Water" less="50 ml less" more="50 ml more" onMinus={() => setMl(ml - 50)} onPlus={() => setMl(ml + 50)} />
<StepperRow label="Every" value="3" unit="days" onMinus={less} onPlus={more} />
```

`StepperRow` is a label with minus and plus beside its value, for several small numbers in one form; it takes `less` and `more` too. `StepButton` is the 44-point button on its own, with a tap area past 48. With nothing beside it to say what it changes, give it `amount` ("5m"), drawn after the sign in a pill at least 64 points wide, so a pair is two pills of one size.

### Props

**Stepper**

| Prop | Type | Default | Use |
|---|---|---|---|
| `value` | `string` | required | The figure shown, already formatted. |
| `onMinus` | `() => void` | required | Called when minus is tapped. |
| `onPlus` | `() => void` | required | Called when plus is tapped. |
| `unit` | `string` | none | A muted unit after the figure, such as "ml". |
| `label` | `string` | none | Names what it changes, so the buttons read "Less water" and "More water". |

**StepperRow**

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The row's label, also used to name its buttons: "Less every", "More every". |
| `value` | `string` | required | The figure shown, already formatted. |
| `onMinus` | `() => void` | required | Called when minus is tapped. |
| `onPlus` | `() => void` | required | Called when plus is tapped. |
| `unit` | `string` | none | A muted unit after the figure, such as "days". |

**StepButton**

| Prop | Type | Default | Use |
|---|---|---|---|
| `icon` | `'minus' \| 'plus'` | required | Which symbol the button draws. |
| `onPress` | `() => void` | required | Called when the button is tapped. |
| `label` | `string` | required | What a screen reader says, such as "Less water". |

**Do** step by what people need, even unevenly. **Don't** type a "−" character; the buttons draw the phone's own symbols.

## SearchField

A box that filters a list as you type: a search symbol, the words, and a button that clears them once there are any.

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
| `autoFocus` | `boolean` | `false` | Raise the keyboard as the box appears. Only on a screen opened to search, such as a Find tab's quick action. |

**Do** name what is searched: "Search plants". **Don't** put a search box over a list short enough to see whole, or clear the words when the list is empty.
