# Feedback

| Moment | Component |
|---|---|
| Something just happened | A toast, from `useToast()` |
| A form is missing something | `FormError` (see [Inputs](inputs.md)) |
| The whole app is in a state, such as offline | `WarningBanner` (see [Pages and sheets](pages-and-sheets.md)) |
| Part of a page needs dealing with, and stays so | `Notice` |
| A page is loading for the first time | `Skeleton` |
| Something short is in progress | `Spinner` |
| There is nothing to show | `EmptyState` |

## Toast

A bar that says what just happened, with the area's badge, a second line and Undo. It is the replacement for "Are you sure?": everyday actions happen at once, and the toast offers Undo for 8 seconds (`TOAST_LIFE_MS`). The bar is the theme's `bar` colour with `onBar` text and a faint edge, and a thin line drains along its foot to show the time left. One toast shows at a time; a new one replaces the last.

<!-- example: toast -->

Wrap the app in `ToastProvider` once, then:

```tsx
const toast = useToast();
await saveWatering(entry);
toast({ message: 'Basil watered', detail: '250 ml', area: 'water', undo: () => deleteWatering(entry.id) });
```

- `undo` adds an Undo button. If it throws or its promise rejects, a "Could not undo" toast follows.
- `actions` adds one more button, such as "Note". Two buttons at most. Every button closes the toast, then acts. Each is drawn 36 points tall but takes taps across 48.
- `offset` on `ToastProvider` lifts toasts clear of a tab bar. `held` stops a toast's time while something covers it, such as a sheet; it starts again from full when let go.
- A toast can be swiped away, down or to either side, never up. It follows the finger and leaves past a third of its width, 40 points down or a quick flick; a shorter drag springs back. A swipe only starts after 10 points, so a tap on a button is still a tap, and a swipe never presses a button. Swiping needs the `GestureHandlerRootView` from [Getting started](../getting-started.md); `ToastProvider` does not add one.
- A screen reader announces every toast as it appears ("Basil watered. Undo available"), queued after whatever it is already saying. "Undo available" is said only when there is an Undo. The message offers each button and Dismiss as actions, and VoiceOver's two-finger scrub dismisses it. The buttons are still stops of their own.
- While a screen reader is on, a toast with a button stays until it is used, dismissed or replaced, and shows no draining line. A toast with no button goes after its time as usual.
- A toast stays longer where the phone asks for more time to act, such as Android's "Time to take action". It never stays less than `lifeMs`.
- With Reduce Motion on, the toast appears in place, without the draining line, and a swipe takes it away at once; a drag let go too soon goes back at once.

`ToastBar` is the bar alone, for a provider of your own: give it `onDismiss` to make it swipeable. `useLife(id, lifeMs, held, onEnd)` is the clock `ToastProvider` uses: it calls `onEnd` once `lifeMs` has passed for the thing named by `id`, stops while `held` is true and starts again from full when let go, and starts a new life for a new `id`. `useScreenReader()` returns `true` while VoiceOver or TalkBack is on, and follows it being turned on and off.

<!-- example: toast-swipe -->

```tsx
const [shown, setShown] = useState(true);
{shown ? <ToastBar message="Entry saved" area="water" actions={[{ label: 'Undo', onPress: undo }]} onDismiss={() => setShown(false)} /> : null}
```

### Props

**toast**

The function from `useToast()` takes one object with these fields.

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string` | required | What happened, in a few words. |
| `detail` | `string` | none | A second line under the message. |
| `area` | `Area` | none | Shows that area's badge. |
| `shape` | `Shape` | none | A picture on the badge in place of the area's own shape. |
| `undo` | `() => void \| Promise<unknown>` | none | Puts things back. Adds an Undo button. |
| `actions` | `ToastAction[]` | none | Other buttons after Undo, each a `label` and an `onPress`. Keep to one. |

This object's type is `ToastInput`.

**ToastProvider**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The app. |
| `offset` | `number` | `72` | How far above the bottom safe area a toast sits, in points, to clear a tab bar. |
| `lifeMs` | `number` | `8000` (`TOAST_LIFE_MS`) | How long a toast stays, in milliseconds, which is the time there is to undo. Longer where the phone's own setting asks. |
| `held` | `boolean` | `false` | Stops the toast's time while something covers it, such as a sheet, and hides the draining line. It starts again from full when let go. |

**ToastBar**

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string` | required | What happened, in a few words. |
| `actions` | `ToastAction[]` | required | Its buttons, such as Undo. Pass `[]` for none. An action labelled "Undo" adds "Undo available" to the announcement. |
| `detail` | `string` | none | A second line under the message. |
| `area` | `Area` | none | Shows that area's badge. |
| `shape` | `Shape` | none | A picture on the badge in place of the area's own shape. |
| `bottom` | `number` | none | Floats the bar this far above the foot of the screen, across the width less the page's margin. Leave it out to place the bar yourself. |
| `lifeMs` | `number` | none | Draws the line that drains along the bar's foot over this many milliseconds. It does not take the bar away: that is the provider's job. |
| `onDismiss` | `() => void` | none | Takes the bar away. Makes the bar swipeable, and is called for a swipe, the screen reader's Dismiss action and VoiceOver's two-finger scrub. |

**Do** say what happened: "Basil watered", "Plant deleted". **Don't** say "Success!" or use an exclamation mark.

## Skeleton

A quiet placeholder in the shape of what is loading, for a page's first load, so the layout does not jump when content arrives. It breathes gently; with Reduce Motion on it is still and fully drawn. A screen reader hears one "Loading" for the whole group, as a progress bar, not each bar.

<!-- example: skeleton -->

```tsx
{plants ? <PlantList plants={plants} /> : <Stack><Skeleton height={104} card /><Skeleton lines={3} /></Stack>}
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `lines` | `number` | none | Bars the height of body text, the last one shorter, as for a paragraph. |
| `height` | `number` | `104` | One block of this height, as for a card or a photo. Used when `lines` is not given. |
| `width` | `DimensionValue` | `'100%'` | The placeholder's width. |
| `label` | `string` | `'Loading'` | What a screen reader says for the whole group. |
| `card` | `boolean` | none | Rounds the block like a card, not like a small control. |

**Do** match the shape of what is loading, so the layout does not jump when it arrives. **Don't** use it for a short wait after a tap: that is a `Spinner`.

## Spinner

The phone's own spinner, with a spoken label, for a short wait such as connecting. For a page's first load, prefer `Skeleton`. With Reduce Motion on it is three still dots in a row of the same size, read as a progress bar with the same label. For a wait that follows a button's tap, use the button's own `loading`, which draws a `Spinner` in the button's text colour.

<!-- example: spinner -->

```tsx
<Spinner label="Connecting" />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | `'Loading'` | What a screen reader says while it spins. |
| `tint` | `string` | muted | Its colour, from `useColors()`, for a spinner on a coloured surface. |

**Do** give it a `label` that says what is happening, such as "Connecting". **Don't** use it for a page's first load.

## EmptyState

What a page shows when it has nothing to list, on a card: a still drawing on a block, what is missing in a few words, one short line, and the button that adds it. The drawing is still, so it is the same with Reduce Motion on, and screen readers skip it. The title is announced as a heading.

<!-- example: empty-state -->

```tsx
<EmptyState art="day" area="water" title="Nothing due today" line="The garden can look after itself for once."
  action={{ label: 'Add plant', onPress: add }} />
```

`area` is required: the drawing sits on that area's colour. The drawings are `day`, `trend`, `round`, `month`, `sheets`, `wait`, `move` and `play` (things people make for themselves); leave `art` out for three of the area's shapes. They are drawn from the app's own shapes, so they suit any theme. `day`, `move` and `play` draw the shapes of the theme's first three areas, or the three you give as `shapes`, left to right; `play` draws the middle one large:

```tsx
<EmptyState art="play" area="sky" shapes={['bath', 'tummy', 'book']} title="No activities yet" />
```

<!-- example: empty-state-play -->

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | required | The area whose colour the drawing sits on. |
| `title` | `string` | required | What is missing, in a few words. |
| `art` | `EmptyArt` | none | One of the named drawings: `'day'`, `'trend'`, `'round'`, `'month'`, `'sheets'`, `'wait'`, `'move'` or `'play'`. Leave it out for three of the area's shapes. |
| `shapes` | `[Shape, Shape, Shape]` | the first three areas' shapes | The three pictures `day`, `move` and `play` draw, left to right. Other drawings ignore it. |
| `line` | `string` | none | One short line under the title. |
| `action` | `{ label: string; onPress: () => void }` | none | The button that adds the missing thing, a small `primary` button. |

**Do** say what is missing and for when: "No plants yet", "Nothing watered this week". **Don't** show sample entries, empty charts or rows of zeros, or tell people what they have not done.

## Notice

A message that stays in the page until it is dealt with, about the content beside it: something that could not load, a limit that has been reached, a setting worth knowing about. It is a quiet outlined panel. The tone changes the symbol and its colour; the words stay in ink, so it reads the same without colour. A screen reader hears the tone's word first, then the title and message as one stop: "Problem: Could not load photos. Check the connection, then try again." The action and the close button are stops of their own, each 48 points to tap.

<!-- example: notice -->

```tsx
<Notice tone="danger" title="Could not load photos" message="Check the connection, then try again."
  action={{ label: 'Try again', onPress: reload }} />
<Notice message="Photos are kept on this phone only." onDismiss={hide} />
```

| Tone | Symbol | Read aloud as | For |
|---|---|---|---|
| `info` | A circled i, in grey | "Note" | Something worth knowing |
| `ok` | A tick, in the `ok` colour | "Done" | Something finished that the page should keep saying |
| `warn` | A triangle, in the `warn` colour | "Warning", as an alert | Something to deal with soon |
| `danger` | A triangle, in the danger colour | "Problem", as an alert | Something that failed |

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string` | required | One or two plain sentences. |
| `title` | `string` | none | A few words in bold above the message. |
| `tone` | `NoticeTone` (`'info' \| 'ok' \| 'warn' \| 'danger'`) | `'info'` | The symbol, its colour and the spoken word before the message. |
| `action` | `{ label: string; onPress: () => void }` | none | One small `secondary` button under the message, named for what it does. |
| `onDismiss` | `() => void` | none | Shows a close button, for a notice that needs no answer. |
| `dismissLabel` | `string` | `'Dismiss'` | What a screen reader says for the close button. |

**Do** start a failure with "Could not" and say what to do next. **Don't** use a notice for what just happened (a toast), for a missing form field (`FormError`) or for a state of the whole app (`WarningBanner`), and never stack several.
