# Wording

Write the words on buttons, toasts, errors, fields and empty pages. An app may add its own rules on top.

## Voice

Write plainly, calmly and briefly. State the fact and let the person judge it.

| The voice is | So it says | And never |
|---|---|---|
| Plain | "Could not save" | "An unexpected error occurred (E_503)" |
| Calm | "Was due 08:00" | "Overdue!", "You missed it" |
| Brief | "Basil watered" | "Your watering has been successfully logged" |
| Adult | "No plants yet" | "Uh-oh, it's lonely in here" |
| Exact | "Delete plant" | "OK", "Yes", "Submit" |

## Style

- **British English, sentence case, 24-hour clock**: "Colour", "Save plant", "14:30".
- **No exclamation marks and no emoji** in the interface.
- **Fewer words.** A control that explains itself gets no caption. An icon and two or three words beat a sentence.
- **Full sentences only for safety or accuracy.** Give a screen reader the fuller wording through `accessibilityLabel`.
- **Speak to an adult**: never cute, never pushy.

## What each thing says

| Thing | Rule | Example |
|---|---|---|
| Button | What it does, in two or three words | "Save plant", "Delete plant" |
| Toast | What happened | "Plant saved", "Plant deleted" |
| Error | Starts "Could not" and says what failed | "Could not save" |
| Form error | What to do, in a few words | "Enter a name" |
| Required field | Its label sits above the box | "Name" |
| Optional field | Named inside the box, with no "Optional" tag | "Note" |
| Empty page | What is missing, and for when | "No plants yet" |
| Question | The action as a question, then what happens | "Delete this plant?" then "This cannot be undone." |
| Back link | Where it goes | "Settings" (read aloud as "Back to Settings") |
| A row's second line | Two or three short tags joined by " · ", never a sentence | "Back border · Until 6 Mar" |

## In code

```tsx
// A button says what it does; a toast says what happened.
// Both name the thing.
<Button label="Save plant" onPress={save} />
toast({ message: 'Basil saved', area: 'sow' });

// A question names the action and says what happens.
// Its answer is the action.
ask({
  title: 'Delete this plant?',
  message: 'Its history is deleted too. This cannot be undone.',
  confirm: 'Delete plant',
});
```

```tsx
// A control that shows only a picture carries words for a
// screen reader.
<IconButton icon="plus" label="Add plant" onPress={add} />
// Its buttons read "Every, less" and "Every, more".
<StepperRow
  label="Every"
  value="3"
  unit="days"
  onMinus={less}
  onPlus={more}
/>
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
| Back link | "Plants" | "Back", "Go back" |
| Second line | "7 plants · 1 job this week" | "There is 1 job to do here this week" |

## One noun per thing

Call each thing by one name on every screen. If the tab is "Plants", the button is "Add plant", the toast is "Plant deleted" and the question is "Delete this plant?". Never let "item", "entry" and "record" mean the same thing.

## Writing values

Write each kind of value one way, from one helper: a duration as "2h 44m", a moment as "Today, 14:00", an average as "4.9 a day". The full table is in [Data display](data-display.md#one-way-to-write-each-value).

## Never

- Tell people they are late, behind or doing badly. Write "Was due 08:00", not "Overdue 7h" or "You missed it".
- Show a raw error message or code.
- Put an example value in a field: a grey "e.g. 250" reads as a real 250.
- Use "OK", "Submit", "Yes" or "No" on a button.
- Explain, sell or comment on the app in the middle of a page. See [the essence](design-language.md#the-essence), rule 12.
- Repeat in a sheet's first row what its header already says.
