# Feedback

Tell a person what just happened, what is loading, what went wrong, or that a page has nothing on it yet.

Not sure which? See [Which one to use](#which-one-to-use).

## Toast

A toast says what just happened and offers Undo for 8 seconds. Use it in place of "Are you sure?" ([why](../giving-feedback.md#save-first-offer-undo)).

<!-- example: toast -->

```tsx
const toast = useToast();

async function water(plant: Plant) {
  const entry = await saveWatering(plant.id, 250);
  toast({
    message: `${plant.name} watered`,
    detail: '250 ml',
    area: 'water',
    undo: () => deleteWatering(entry.id),
  });
}
```

### Set it up

Wrap the app in `ToastProvider` once. Swiping a toast away also needs the `GestureHandlerRootView` from [Getting started](../getting-started.md).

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

**Do**
- Say what happened, with the thing's name: "Basil watered", "Note deleted".
- Call `toast` after the action succeeds.
- Keep to two buttons in all.

**Don't**
- Write "Success!" or use an exclamation mark.

### Building your own provider

- **`ToastBar`** is the bar on its own. Give it `onDismiss` to make it swipeable. Its buttons go under its words when larger text leaves no room beside them.
- **`useKeyboardHeight()`** returns how much of the foot of the screen the open keyboard covers, or 0. Rest the bar above it.
- **`useLife(id, lifeMs, held, onEnd)`** is the timer. It calls `onEnd` after `lifeMs`. It stops while `held`, then starts again from full, as it does for a new `id`.
- **`useScreenReader()`** returns `true` while VoiceOver or TalkBack is on.

<!-- example: toast-swipe -->

```tsx
const [shown, setShown] = useState(true);

{shown ? (
  <ToastBar
    message="Note saved"
    area="water"
    actions={[{ label: 'Undo', onPress: undo }]}
    onDismiss={() => setShown(false)}
  />
) : null}
```

### Good to know

- **One at a time**: a new toast replaces the last.
- **Buttons** close the toast first, then run.
- **A failed Undo**: if `undo` throws or rejects, a "Could not undo" toast follows.
- **A double tap** is safe. A button does nothing for the toast's first 0.4 seconds, and the place it leaves takes taps for 0.6 seconds more.
- **With the keyboard open**, it rests just above it.
- **Swiping**: down or to either side removes it. It follows the finger, and leaves as fast as it was thrown. A shorter drag springs back.
- **Screen readers** hear each toast as it appears: "Basil watered. Undo available". Its buttons and Dismiss are also offered as actions.
- **With a screen reader on**, a toast with a button stays until it is used, dismissed or replaced.
- **More time**: a toast stays longer when the phone asks for it, such as Android's "Time to take action".
- **Reduce Motion**: the toast appears in place, with no time line.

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

A skeleton is a grey placeholder in the shape of what is loading. Use it for a page's first load, so nothing jumps when the content arrives.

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

**Do**
- Match the shape of what is loading.

**Don't**
- Use it for a short wait after a tap: use a `Spinner`.

### Good to know

It fades gently in and out; with Reduce Motion on it is still. A screen reader hears one "Loading" for the whole placeholder.

## Spinner

A spinner is the phone's own turning wheel, with a spoken label. Use it for a short wait such as connecting.

<!-- example: spinner -->

```tsx
{connecting ? <Spinner label="Connecting" /> : <SyncStatus />}
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | `'Loading'` | What a screen reader says while it spins. |
| `tint` | `string` | muted | Its colour, from `useColors()`, for a spinner on a coloured surface. |

**Do**
- Give it a `label` that says what is happening, such as "Connecting".

**Don't**
- Use it for a page's first load: use a `Skeleton`.

### Good to know

- **After a button's tap**, use the button's own `loading` prop instead.
- **With Reduce Motion on**, it is three still dots.

## EmptyState

`EmptyState` is what a page shows when it has nothing to list: a drawing, what is missing, and the button that adds the first one.

<!-- example: empty-state -->

```tsx
{notes.length ? <NoteList notes={notes} /> : (
  <EmptyState
    art="sheets"
    area="water"
    title="No notes yet"
    line="Write down what you sowed and when."
    action={{ label: 'Add note', onPress: addNote }}
  />
)}
```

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

**Do**
- Say what is missing and for when: "No plants yet", "Nothing watered this week".

**Don't**
- Show sample entries, empty charts or rows of zeros, or tell people what they have not done.

### The drawings

Pick a drawing with `art`, by what is missing:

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

Leave `art` out to draw three of the area's own shape. Pass `shapes` to choose the three that `day`, `move` and `play` draw:

```tsx
<EmptyState
  art="play"
  area="lilac"
  shapes={['leaf', 'scallop', 'pebble']}
  title="No recipes yet"
  action={{ label: 'Add recipe', onPress: addRecipe }}
/>
```

<!-- example: empty-state-play -->

For a drawing of your own, such as an illustration or a mascot, pass `picture`. It takes the place of `art` and fills the same coloured panel, which is as wide as the card and 132 points tall:

```tsx
<EmptyState area="pea" title="Nothing planted yet" picture={<Seedling />}
  action={{ label: 'Add plant', onPress: addPlant }} />
```

<!-- example: empty-state-picture -->

Screen readers skip the picture, so put no words or buttons in it. If it moves, give it a still version for Reduce Motion.

### Good to know

- **An empty section** inside a full page needs only one muted `Text` line. See [Empty states](../empty-states.md).
- **Screen readers** skip the drawing and hear the title as a heading.

## Notice

A notice stays on the page, next to the content it is about, until it is dealt with.

<!-- example: notice -->

```tsx
<Notice
  tone="danger"
  title="Could not load photos"
  message="Check the connection, then try again."
  action={{ label: 'Try again', onPress: reload }}
/>
<Notice
  message="Photos are kept on this phone only."
  onDismiss={hide}
/>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string` | required | One or two plain sentences. |
| `title` | `string` | none | A few words in bold above the message. |
| `tone` | `NoticeTone` (`'info' \| 'ok' \| 'warn' \| 'danger'`) | `'info'` | Sets the symbol, its colour and the word spoken first. |
| `action` | `{ label: string; onPress: () => void }` | none | One small `secondary` button under the message, named for what it does. |
| `onDismiss` | `() => void` | none | Shows a close button. Only for a notice that needs no answer. |
| `dismissLabel` | `string` | `'Dismiss'` | What a screen reader says for the close button. |

**Do**
- Start a failure with "Could not", and say what to do next.

**Don't**
- Show several notices stacked together.

### Tones

The `tone` changes only the symbol and its colour, so the words read the same without colour.

| Tone | Symbol | Read aloud as | For |
|---|---|---|---|
| `info` | A circled i, in grey | "Note" | Something worth knowing |
| `ok` | A tick in a circle, in the `ok` colour | "Done" | Something finished that the page should keep showing |
| `warn` | A triangle, in the `warn` colour | "Warning", as an alert | Something to deal with soon |
| `danger` | A triangle, in the danger colour | "Problem", as an alert | Something that failed |

### Good to know

A screen reader hears the tone's word, the title and the message as one stop: "Problem: Could not load photos. Check the connection, then try again." The buttons are stops of their own, and are raised from the panel (`useRaised`).

## Which one to use

| What is happening | Use |
|---|---|
| Something just happened, such as a save | A toast, from `useToast()` |
| A form is missing something | `FormError` (see [Inputs](inputs.md)) |
| The whole app is in a state, such as offline | `WarningBanner` (see [Pages and sheets](pages-and-sheets.md)) |
| Part of a page needs dealing with, and stays that way | `Notice` |
| A page is loading for the first time | `Skeleton` |
| A short wait, such as connecting | `Spinner` |
| There is nothing to show | `EmptyState` |
