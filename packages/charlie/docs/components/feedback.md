# Feedback

| Moment | Component |
|---|---|
| Something just happened | A toast, from `useToast()` |
| A form is missing something | `FormError` (see [Inputs](inputs.md)) |
| The whole app is in a state, such as offline | `WarningBanner` (see [Pages and sheets](pages-and-sheets.md)) |
| A page is loading for the first time | `Skeleton` |
| Something short is in progress | `Spinner` |
| There is nothing to show | `EmptyState` |

## Toast

A bar that says what just happened, with the area's badge, a second line and Undo. It is the replacement for "Are you sure?": everyday actions happen at once, and the toast offers Undo for 8 seconds.

<!-- example: toast -->

Wrap the app in `ToastProvider` once, then:

```tsx
const toast = useToast();
await saveWatering(entry);
toast({ message: 'Basil watered', detail: '250 ml', area: 'water', undo: () => deleteWatering(entry.id) });
```

- `undo` adds an Undo button. If it throws, a "Could not undo" toast follows.
- `actions` adds one more button, such as "Note". Two buttons at most.
- `offset` on `ToastProvider` lifts toasts clear of a tab bar. `held` stops a toast's time while something covers it, such as a sheet; it starts again from full when let go.
- A toast can be swiped away, down or to either side. It follows the finger and leaves past a third of its width, 40 points down or a quick flick; a shorter drag springs back. A swipe never presses a button. Swiping needs the `GestureHandlerRootView` from [Getting started](../getting-started.md).
- A screen reader announces every toast ("Basil watered. Undo available"), and its message offers each button and Dismiss as actions. While a screen reader is on, a toast with a button stays until it is used, dismissed or replaced.
- A toast stays longer where the phone asks for more time to act, such as Android's "Time to take action".
- With Reduce Motion on, the toast appears in place, without the draining line that shows the time left, and a swipe takes it away at once.

`ToastBar` is the bar alone, for a provider of your own: give it `onDismiss` to make it swipeable. `useLife(id, lifeMs, held, onEnd)` is the clock `ToastProvider` uses, and `useScreenReader()` says whether VoiceOver or TalkBack is on.

**Do** say what happened: "Basil watered", "Plant deleted". **Don't** say "Success!" or use an exclamation mark.

## Skeleton

A quiet placeholder in the shape of what is loading, for a page's first load, so the layout does not jump when content arrives. It breathes gently; with Reduce Motion on it is still. A screen reader hears one "Loading" for the whole group.

<!-- example: skeleton -->

```tsx
{plants ? <PlantList plants={plants} /> : <Stack><Skeleton height={104} card /><Skeleton lines={3} /></Stack>}
```

## Spinner

The phone's own spinner, with a spoken label, for a short wait such as connecting. For a page's first load, prefer `Skeleton`.

## EmptyState

What a page shows when it has nothing to list: a still drawing on a block, what is missing in a few words, one short line, and the button that adds it.

<!-- example: empty-state -->

```tsx
<EmptyState art="day" area="water" title="Nothing due today" line="The garden can look after itself for once."
  action={{ label: 'Add plant', onPress: add }} />
```

`area` is required: the drawing sits on that area's colour. The drawings are `day`, `trend`, `round`, `month`, `sheets`, `wait`, `move` and `play` (things people make for themselves); leave `art` out for three of the area's shapes. They are drawn from the app's own shapes, so they suit any theme. `day`, `move` and `play` draw the shapes of the theme's first three areas, or the three you give as `shapes`, left to right; `play` draws the middle one large:

```tsx
<EmptyState art="play" area="sky" shapes={['bath', 'tummy', 'book']} title="No activities yet" />
```

**Do** say what is missing and for when: "No plants yet", "Nothing watered this week". **Don't** show sample entries, empty charts or rows of zeros, or tell people what they have not done.
