# Giving feedback

Use this page to pick how the app answers an action: a toast, an error, a notice, a banner or a loading state, and what each one says. Small answers suit things that happen often; failures get plain words. The components themselves are on the [Feedback](components/feedback.md) page.

## Save first, offer Undo

Everyday actions happen at once. A toast then says what happened and offers Undo for at least 8 seconds. This replaces "Are you sure?": people learn to tap through a question asked before every action, so it stops nobody.

```tsx
async function remove(plant: Plant) {
  await archivePlant(plant.id);
  toast({ message: `${plant.name} removed`, detail: 'Its history is kept', area: 'water',
    undo: () => restorePlant(plant.id) });
}
```

Ask first only when Undo cannot put it right: a permanent delete, or a choice of scope such as "Change which dates?". Ask in a sheet with `useConfirm`. Say in one sentence what will happen, and make the answer the action itself.

```tsx
const [ask, sheet] = useConfirm();

async function deleteForGood(plant: Plant) {
  if (!(await ask({ title: `Delete ${plant.name}?`, message: 'Its history is deleted too. This cannot be undone.',
    confirm: 'Delete plant' }))) return;
  await deletePlant(plant.id);
  toast({ message: `${plant.name} deleted` });
}
```

**Do** make everything that can be undone undoable, and then never ask about it. **Don't** ask "Are you sure?", use the system alert, or label the answers "Yes" and "No".

## Which answer to use

| Moment | Answer | Example |
|---|---|---|
| A press | The control fades while pressed | Built into every control |
| Something was saved, changed or removed | A toast, with Undo | "Basil watered" |
| A form is missing something | `FormError` above the main button | "Enter a name" |
| An action failed | A toast or `Notice` that starts "Could not" | "Could not save" |
| Part of a page needs dealing with | `Notice`, in the page | "3 photos did not upload" |
| The whole app is in a state | `WarningBanner`, under the status bar | "Offline. Changes will sync." |
| A page is loading for the first time | `Skeleton` in the shape of what is coming | |
| A short wait | `Spinner`, with a spoken label | "Connecting" |
| Nothing to show | `EmptyState` | "No plants yet" |

Show one signal for one state. If the banner says the app is offline, no page says it again.

## Say what happened

A toast states the fact in the past tense, in a few words, with the thing's own name.

| Do | Don't |
|---|---|
| "Basil watered" | "Success!" |
| "Plant removed" | "Your plant has been successfully removed." |
| "Reminder set for 08:00" | "Done" |

Its second line holds the detail, such as "250 ml". It carries two buttons at most: Undo, and one more such as "Note".

## When something fails

- **Start with "Could not"** and say what failed in plain words: "Could not save", "Could not load photos".
- **Say what to do next**, if there is something: "Check the connection, then try again."
- **Keep what was typed.** A form that fails to save stays open with everything in it.
- **Never show a raw error message or code.**
- **A failed Undo says so**: the toast shows "Could not undo" on its own.

```tsx
try {
  await savePlant(draft);
  close();
  toast({ message: `${draft.name} saved`, area: 'sow' });
} catch {
  toast({ message: 'Could not save', detail: 'Nothing was lost. Try again.' });
}
```

**Do** treat a failure as the app's, in the app's words. **Don't** blame the person ("You entered an invalid name") or show nothing at all.

## Loading

- **Show the page's shape for a first load**, not a spinner, so nothing jumps when the content arrives.
- **Never draw a first frame from a guess.** A screen that mounts again starts from the last value it read, so it does not flash a default and then change. While a page or sheet's content is still being read, `Screen loading` draws it empty in its own colours.
- **Never block the whole screen** for something that can finish in the background.

```tsx
{plants ? <PlantList plants={plants} /> : <Stack><Skeleton height={104} card /><Skeleton lines={3} /></Stack>}
```

## Touch and sound

- **Every haptic comes with a change on screen**, because Low Power Mode turns haptics off.
- **Match the haptic to the moment**: a light tap for a save, a selection tick for each step of a stepper, a warning with a form error.
- **No sound of its own** unless the person switches it on.

## Calm

- **Never sell or ask for a rating in the middle of a task.**
- **No streaks, scores or badges**, and no list of what was achieved. A list with gaps in it shows people what they did not do.
- **A notification states a fact**, and can be turned off where it is set.
