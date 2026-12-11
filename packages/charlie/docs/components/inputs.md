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

**Do** keep labels to one or two words. **Don't** show an example value, which reads as a real one, or write "(optional)".

## FormError

What a form still needs, in a few words, above its main button, after Save was tapped without it. It has an alert icon, so it never relies on red alone, and a screen reader says it when it appears or changes, on iPhone as well as Android.

```tsx
<FormError message={error} />
<Button label="Save plant" onPress={save} />
```

**Do** say what to do: "Enter a name". **Don't** blame: "You forgot the name", or show raw errors.

## Stepper, StepperRow and StepButton

`Stepper` is one large number with minus and plus at the ends of a track. On a `Screen` with an `area` the track takes the area's wash. `label` names what it changes, in a few words, and is required: the figure is read as "Water 250 ml", and the buttons as "Water, less" and "Water, more". Better still, say what one tap does with `less` and `more`: "50 ml less". Each press announces the new figure, so nobody has to swipe back to hear it.

<!-- example: stepper -->

```tsx
<Stepper value={String(ml)} unit="ml" label="Water" less="50 ml less" more="50 ml more" onMinus={() => setMl(ml - 50)} onPlus={() => setMl(ml + 50)} />
<StepperRow label="Every" value="3" unit="days" onMinus={less} onPlus={more} />
```

`StepperRow` is a label with minus and plus beside its value, for several small numbers in one form; it takes `less` and `more` too. `StepButton` is the 44-point button on its own, with a tap area past 48. With nothing beside it to say what it changes, give it `amount` ("5m"), drawn after the sign in a pill at least 64 points wide, so a pair is two pills of one size.

**Do** step by what people need, even unevenly. **Don't** type a "−" character; the buttons draw the phone's own symbols.
