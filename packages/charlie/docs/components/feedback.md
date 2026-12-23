# Feedback

These components tell a person what just happened, what is loading, what went wrong, or that a page has nothing on it yet.

| What is happening | Use |
|---|---|
| Something just happened, such as a save | A toast, from `useToast()` |
| A form is missing something | `FormError` (see [Inputs](inputs.md)) |
| The whole app is in a state, such as offline | `WarningBanner` (see [Pages and sheets](pages-and-sheets.md)) |
| Part of a page needs dealing with, and stays that way | `Notice` |
| A page is loading for the first time | `Skeleton` |
| A short wait, such as connecting | `Spinner` |
| There is nothing to show | `EmptyState` |

## Toast

A toast is a bar at the foot of the screen that says what just happened, with an Undo button. Use it in place of "Are you sure?": everyday actions happen at once, and the toast offers Undo for 8 seconds (`TOAST_LIFE_MS`).

<!-- example: toast -->

Wrap the app in `ToastProvider` once. Then call the function from `useToast()` after the action succeeds:

```tsx
const toast = useToast();

async function water(plant: Plant) {
  const entry = await saveWatering(plant.id, 250);
  toast({ message: `${plant.name} watered`, detail: '250 ml', area: 'water', undo: () => deleteWatering(entry.id) });
}
```

**How it looks.** The bar uses the theme's `bar` colour with `onBar` text and a faint edge, with the area's badge on the left. A thin line along its foot shrinks to show the time left. One toast shows at a time, and a new one replaces the last.

**Buttons.**
- `undo` adds an Undo button. If `undo` throws or its promise rejects, a "Could not undo" toast follows.
- `actions` adds one more button, such as "Add note". Keep to two buttons in all.
- Every button closes the toast first, then runs its action.
- A double tap is safe both ways. A button does nothing for the toast's first 0.4 seconds, and the place it leaves takes taps for 0.6 seconds more, so neither tap lands on the wrong thing.
- Each button is drawn 36 points tall but takes taps across 48.

**Placing and pausing.**
- `offset` on `ToastProvider` lifts toasts above a tab bar.
- While the keyboard is open, a toast rests just above it.
- `held` pauses a toast's time while something covers it, such as a sheet. When `held` turns false, the time starts again from full.

**Swiping away.** A toast can be swiped down or to either side, never up. It follows the finger. It leaves when dragged past a third of its width or 40 points down, or when flicked, as fast as it was thrown; a shorter drag springs back. A swipe starts only after 10 points of movement, so a tap on a button stays a tap, and a swipe never presses a button. Swiping needs the `GestureHandlerRootView` from [Getting started](../getting-started.md); `ToastProvider` does not add one.

**Screen readers.**
- Every toast is announced as it appears, after whatever is already being said: "Basil watered. Undo available". "Undo available" is said only when there is an Undo.
- The message offers each button and Dismiss as actions, and VoiceOver's two-finger scrub dismisses it. The buttons are also stops of their own.
- While a screen reader is on, a toast with a button stays until it is used, dismissed or replaced, and shows no time line. A toast with no button goes after its time as usual.

**Timing and Reduce Motion.**
- A toast stays longer when the phone asks for more time to act, such as Android's "Time to take action". It never stays less than `lifeMs`.
- With Reduce Motion on, the toast appears in place with no time line. A swipe removes it at once, and a drag let go too soon goes back at once.

**Building your own provider.** `ToastProvider` is made from these parts:
- `ToastBar` is the bar on its own. Give it `onDismiss` to make it swipeable. Its buttons go under its words when larger text leaves no room beside them.
- `useKeyboardHeight()` returns how much of the foot of the screen the open keyboard covers, or 0. Rest the bar above it.
- `useLife(id, lifeMs, held, onEnd)` is the timer. It calls `onEnd` once `lifeMs` has passed for the item named by `id`. It pauses while `held` is true and starts again from full when let go. A new `id` starts a new timer.
- `useScreenReader()` returns `true` while VoiceOver or TalkBack is on, and updates when either is turned on or off.

<!-- example: toast-swipe -->

```tsx
const [shown, setShown] = useState(true);

{shown ? (
  <ToastBar message="Note saved" area="water" actions={[{ label: 'Undo', onPress: undo }]} onDismiss={() => setShown(false)} />
) : null}
```

### Props

**toast**

The function from `useToast()` takes one object of type `ToastInput`:

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string` | required | What happened, in a few words. |
| `detail` | `string` | none | A second line under the message. |
| `area` | `Area` | none | Shows that area's badge. |
| `shape` | `Shape` | none | Shows this shape on the badge instead of the area's own. |
| `undo` | `() => void \| Promise<unknown>` | none | Puts things back. Adds an Undo button. |
| `actions` | `ToastAction[]` | none | More buttons after Undo, each a `label` and an `onPress`. Keep to one. |

**ToastProvider**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The app. |
| `offset` | `number` | `72` | How far above the bottom safe area a toast sits, in points, to clear a tab bar. |
| `lifeMs` | `number` | `8000` (`TOAST_LIFE_MS`) | How long a toast stays, in milliseconds. This is the time there is to undo. The phone's own setting can make it longer. |
| `held` | `boolean` | `false` | Pauses the toast's time and hides the time line while something covers it. Starts again from full when set back to `false`. |

**ToastBar**

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string` | required | What happened, in a few words. |
| `actions` | `ToastAction[]` | required | Its buttons, such as Undo. Pass `[]` for none. An action labelled "Undo" adds "Undo available" to the announcement. |
| `detail` | `string` | none | A second line under the message. |
| `area` | `Area` | none | Shows that area's badge. |
| `shape` | `Shape` | none | Shows this shape on the badge instead of the area's own. |
| `bottom` | `number` | none | Floats the bar this many points above the foot of the screen, full width less the page margin. Leave it out to place the bar yourself. |
| `lifeMs` | `number` | none | Draws the time line, shrinking over this many milliseconds. It does not remove the bar; the provider does that. |
| `onDismiss` | `() => void` | none | Removes the bar and makes it swipeable. Called for a swipe, the screen reader's Dismiss action and VoiceOver's two-finger scrub. |

**Do** say what happened, with the thing's name: "Basil watered", "Note deleted". **Don't** write "Success!" or use an exclamation mark.

## Highlight

`Highlight` marks the thing just added, so it can be found on its page. The `Screen` it is on scrolls to it, and an outline shows round it for two seconds.

<!-- example: highlight -->

```tsx
<Highlight on={added === plant.id} onDone={() => setAdded(null)}>
  <Block area="water" label={plant.name} onPress={() => openPlant(plant.id)}>…</Block>
</Highlight>
```

- **The outline** fades in, holds and fades out. It never pulses, takes no taps and moves nothing on the page.
- **With Reduce Motion on**, it is simply there for the same two seconds, and the page jumps rather than slides.
- **A screen reader** is told nothing by it. Say what was added on a toast.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `on` | `boolean` | required | Marks the thing. |
| `onDone` | `() => void` | none | Called after two seconds. Turn `on` off in it. |
| `fill` | `boolean` | `false` | Fills the space its parent gives it, as a card in a grid does. |
| `children` | `ReactNode` | required | The thing. |

`HIGHLIGHT_MS` is how long it lasts.

**Do** mark one thing, once, after it is added. **Don't** use it to draw attention to something that was there already.

## Skeleton

A skeleton is a grey placeholder in the shape of what is loading. Use it for a page's first load, so the layout does not jump when the content arrives. It fades gently in and out; with Reduce Motion on it is still and fully drawn. A screen reader hears one "Loading" for the whole placeholder, as a progress bar.

<!-- example: skeleton -->

```tsx
{plants ? <PlantList plants={plants} /> : (
  <Stack>
    <Skeleton height={104} card />
    <Skeleton lines={3} />
  </Stack>
)}
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `lines` | `number` | none | Draws this many bars the height of body text, the last one shorter, like a paragraph. |
| `height` | `number` | `104` | Draws one block this tall, like a card or a photo. Used when `lines` is not given. |
| `width` | `DimensionValue` | `'100%'` | The placeholder's width. |
| `label` | `string` | `'Loading'` | What a screen reader says for the whole placeholder. |
| `card` | `boolean` | none | Rounds the block like a card, not like a small control. |

**Do** match the shape of what is loading. **Don't** use it for a short wait after a tap: use a `Spinner`.

## Spinner

A spinner is the phone's own turning wheel, with a spoken label. Use it for a short wait such as connecting. With Reduce Motion on it is three still dots of the same size, read as a progress bar with the same label.

<!-- example: spinner -->

```tsx
{connecting ? <Spinner label="Connecting" /> : <SyncStatus />}
```

For a wait after a button's tap, use the button's own `loading` prop instead; it draws a `Spinner` in the button's text colour. For a page's first load, use `Skeleton`.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | `'Loading'` | What a screen reader says while it spins. |
| `tint` | `string` | muted | Its colour, from `useColors()`, for a spinner on a coloured surface. |

**Do** give it a `label` that says what is happening, such as "Connecting". **Don't** use it for a page's first load.

## EmptyState

`EmptyState` is what a page shows when it has nothing to list. It is a card with a drawing on a block of colour, what is missing in a few words, one short line, and the button that adds the first one. The drawing does not move, so it looks the same with Reduce Motion on, and screen readers skip it. The title is announced as a heading.

<!-- example: empty-state -->

```tsx
{notes.length ? <NoteList notes={notes} /> : (
  <EmptyState art="sheets" area="water" title="No notes yet" line="Write down what you sowed and when."
    action={{ label: 'Add note', onPress: addNote }} />
)}
```

`area` is required: the drawing sits on that area's colour. Pick a drawing with `art`, by what is missing:

| `art` | Draws | For example |
|---|---|---|
| `day` | An empty day | "Nothing due today" |
| `trend` | Two bars, and outlines where the rest will go | "Not enough history yet" |
| `round` | A dashed ring, for something that repeats | "No routines yet" |
| `month` | A calendar with only today marked | "Nothing planned this month" |
| `sheets` | A stack of blank pages | "No notes yet" |
| `wait` | A moon over an empty band, for "not yet" | "Nothing started yet" |
| `move` | Shapes arriving from an outlined phone, for importing | "Nothing imported yet" |
| `play` | One shape large and two small, for things people make for themselves | "No recipes yet" |

Leave `art` out to draw three of the area's own shapes. The drawings are made from the app's own shapes, so they suit any theme. `day`, `move` and `play` draw the shapes of the theme's first three areas, left to right, unless you pass three as `shapes`. `play` draws the middle one large:

```tsx
<EmptyState art="play" area="lilac" shapes={['leaf', 'scallop', 'pebble']} title="No activities yet"
  action={{ label: 'Add activity', onPress: addActivity }} />
```

<!-- example: empty-state-play -->

For a drawing of your own, such as an illustration or a mascot, pass `picture`. It takes the place of `art` and fills the same coloured panel, which is as wide as the card and 132 points tall:

```tsx
<EmptyState area="pea" title="Nothing planted yet" picture={<Seedling />}
  action={{ label: 'Add plant', onPress: addPlant }} />
```

<!-- example: empty-state-picture -->

Screen readers skip the picture, so put no words or buttons in it. If it moves, give it a still version for Reduce Motion.

For an empty section inside a full page, use one muted `Text` line instead, such as "Nothing due today". See [Empty states](../empty-states.md).

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | required | The area whose colour the drawing sits on. |
| `title` | `string` | required | What is missing, in a few words. |
| `art` | `EmptyArt` | none | One of the drawings: `'day'`, `'trend'`, `'round'`, `'month'`, `'sheets'`, `'wait'`, `'move'` or `'play'`. Leave it out for three of the area's shapes. |
| `picture` | `ReactNode` | none | A drawing of your own on the same panel. It wins over `art`. |
| `shapes` | `[Shape, Shape, Shape]` | the first three areas' shapes | The three shapes `day`, `move` and `play` draw, left to right. Other drawings ignore it. |
| `line` | `string` | none | One short line under the title. |
| `action` | `{ label: string; onPress: () => void }` | none | The button that adds the missing thing, drawn as a small `primary` button. |

**Do** say what is missing and for when: "No plants yet", "Nothing watered this week". **Don't** show sample entries, empty charts or rows of zeros, or tell people what they have not done.

## Notice

A notice is a message that stays on the page, next to the content it is about, until it is dealt with. Use it for something that could not load, a limit that has been reached, or a setting worth knowing about.

<!-- example: notice -->

```tsx
<Notice tone="danger" title="Could not load photos" message="Check the connection, then try again."
  action={{ label: 'Try again', onPress: reload }} />
<Notice message="Photos are kept on this phone only." onDismiss={hide} />
```

It is a plain outlined panel, and its buttons are raised from it (`useRaised`). The `tone` changes only the symbol and its colour; the words stay in ink, so it reads the same without colour.

| Tone | Symbol | Read aloud as | For |
|---|---|---|---|
| `info` | A circled i, in grey | "Note" | Something worth knowing |
| `ok` | A tick in a circle, in the `ok` colour | "Done" | Something finished that the page should keep showing |
| `warn` | A triangle, in the `warn` colour | "Warning", as an alert | Something to deal with soon |
| `danger` | A triangle, in the danger colour | "Problem", as an alert | Something that failed |

A screen reader hears the tone's word, then the title and message, as one stop: "Problem: Could not load photos. Check the connection, then try again." The action button and the close button are stops of their own, each at least 48 points to tap.

Which one to use:
- **`Notice`** for one part of a page that needs dealing with: "Could not load photos".
- **A toast** for something that just happened: "Basil watered".
- **`FormError`** for a form that is missing something: "Enter a name".
- **`WarningBanner`** for a state of the whole app: "Offline".

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string` | required | One or two plain sentences. |
| `title` | `string` | none | A few words in bold above the message. |
| `tone` | `NoticeTone` (`'info' \| 'ok' \| 'warn' \| 'danger'`) | `'info'` | Sets the symbol, its colour and the word spoken first. |
| `action` | `{ label: string; onPress: () => void }` | none | One small `secondary` button under the message, named for what it does. |
| `onDismiss` | `() => void` | none | Shows a close button. Only for a notice that needs no answer. |
| `dismissLabel` | `string` | `'Dismiss'` | What a screen reader says for the close button. |

**Do** start a failure with "Could not", and say what to do next. **Don't** show several notices stacked together.
