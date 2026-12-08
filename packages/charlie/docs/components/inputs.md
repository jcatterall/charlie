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

`kind` sets the keyboard and lets the phone fill the field in: `email`, `code` (an emailed sign-in code), `invite` (a code someone shared, in capitals), `name`, `password`, `newPassword`, `search`. `unit` sits inside the box after the value.

**Do** keep labels to one or two words. **Don't** show an example value, which reads as a real one, or write "(optional)".

## FormError

What a form still needs, in a few words, above its main button, after Save was tapped without it. It is announced as an alert.

```tsx
<FormError message={error} />
<Button label="Save plant" onPress={save} />
```

**Do** say what to do: "Enter a name". **Don't** blame: "You forgot the name", or show raw errors.

## Stepper, StepperRow and StepButton

`Stepper` is one large number with minus and plus at the ends of a track. On a `Screen` with an `area` the track takes the area's wash. `label` names what it changes, so the buttons read "Less water" and "More water". Without it they read "Less" and "More", which only makes sense when the screen is about one thing; pass `label` whenever you can.

<!-- example: stepper -->

```tsx
<Stepper value={String(ml)} unit="ml" label="water" onMinus={() => setMl(ml - 50)} onPlus={() => setMl(ml + 50)} />
<StepperRow label="Every" value="3" unit="days" onMinus={less} onPlus={more} />
```

`StepperRow` is a label with minus and plus beside its value, for several small numbers in one form. `StepButton` is the 44-point button on its own, with a tap area past 48.

**Do** step by what people need, even unevenly. **Don't** type a "−" character; the buttons draw the phone's own symbols.
