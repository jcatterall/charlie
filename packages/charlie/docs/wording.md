# Wording

Words are part of the design. These rules hold for every app built with charlie; an app may add its own on top.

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

## Never

- Tell people they are late, behind or doing badly. State timing as a plain fact: "Was due 08:00", not "Overdue 7h" or "You missed it".
- Show a raw error message or code.
- Show an example value in a field, which reads as a real one.
- Use "OK", "Submit", "Yes" or "No" as button labels.
