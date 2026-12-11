# Wording

Words are part of the design. These rules hold for every app built with charlie; an app may add its own on top.

## Voice

Charlie's voice is a capable friend who respects your time: plain, calm and brief. It states facts and leaves the judging to you.

| The voice is | So it says | And never |
|---|---|---|
| Plain | "Could not save" | "An unexpected error occurred (E_503)" |
| Calm | "Was due 08:00" | "Overdue!", "You missed it" |
| Brief | "Basil watered" | "Your watering has been successfully logged" |
| Adult | "No plants yet" | "Uh-oh, it's lonely in here" |
| Exact | "Delete plant" | "OK", "Yes", "Submit" |

## Style

- **British English, sentence case, 24-hour clock.** "Colour", "Save entry", "14:30".
- **No exclamation marks and no emoji** in the interface.
- **Fewer words.** If a control explains itself, add no caption. An icon and two or three words beat a sentence. Keep full sentences for safety or accuracy, and give the fuller wording to the screen reader through `accessibilityLabel`.
- **Speak to an adult.** Plain and calm, never cute, never pushy.

## Patterns

| Thing | Rule | Example |
|---|---|---|
| Button | What it does, two or three words | "Save entry", "Delete plant" |
| Toast | What happened | "Entry saved", "Plant deleted" |
| Error | Starts "Could not", says what failed | "Could not save" |
| Form error | What to do, a few words | "Enter a name" |
| Required field | Label above the box | "Name" |
| Optional field | Named inside the box, no "Optional" tag | "Note" |
| Empty page | What is missing and for when | "No plants yet" |
| Confirm question | The action as a question, then what happens | "Delete this plant?" / "This cannot be undone." |
| Back link | Where it goes | "Settings" (read as "Back to Settings") |
| A row's second line | Two or three short tags joined by " · ", never a sentence | "Back border · Until 6 Mar" |

## In code

```tsx
// Buttons say what they do. Toasts say what happened. Both name the thing.
<Button label="Save plant" onPress={save} />
toast({ message: 'Basil saved', area: 'sow' });

// A question names the action, says what happens, and its answer is the action.
ask({ title: 'Delete this plant?', message: 'Its history is deleted too. This cannot be undone.', confirm: 'Delete plant' });

// A control that shows only a picture carries its words for a screen reader.
<IconButton icon="plus" label="Add plant" onPress={add} />
<StepperRow label="Every" value="3" unit="days" onMinus={less} onPlus={more} />   // reads "Every, less" and "Every, more"
```

## Do and don't

| Thing | Do | Don't |
|---|---|---|
| Button | "Save plant" | "Submit", "OK", "Save Plant" |
| Toast | "Plant deleted" | "Success!", "Deleted successfully" |
| Error | "Could not load photos" | "Error: request failed", "Oops" |
| Form error | "Enter a name" | "Name is a required field", "You forgot the name" |
| Empty page | "No plants yet" | "You haven't added any plants" |
| Timing | "Was due 08:00", "Due 10:30" | "Overdue 7h", "Late" |
| Comparison | "Was 19" | "Up 26%, great work" |
| A guess | "Around 20:30" | "20:30" |
| Field label | "Note" | "Note (optional)", "Add a note here" |
| Link back | "Plants" | "Back", "Go back" |
| Second line | "7 plants · 1 job this week" | "There is 1 job to do here this week" |

## One noun per thing

Call a thing by one name on every screen. If the tab is "Plants", the button is "Add plant", the toast is "Plant deleted" and the question is "Delete this plant?". Do not let "item", "entry" and "record" stand for the same thing.

## Writing values

Write each kind of value one way, from one helper: a duration as "2h 44m", a moment as "Today, 14:00", an average as "4.9 a day". The table is in [Data display](data-display.md).

## Never

- Tell people they are late, behind or doing badly. State timing as a plain fact: "Was due 08:00", not "Overdue 7h" or "You missed it".
- Show a raw error message or code.
- Show an example value in a field, which reads as a real one.
- Use "OK", "Submit", "Yes" or "No" as button labels.
- Explain the app, offer something or comment on it in the middle of a page. See [the essence](design-language.md), rule 12.
- Repeat in a sheet's first row what its header already says.
