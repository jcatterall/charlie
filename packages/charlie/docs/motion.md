# Motion

Animate a change the charlie way: small, quick, and with a complete still version for people who turn motion off.

In charlie, motion only shows that something happened. Nothing moves for decoration.

## Rules

- **Every animation has a complete still version.** With the phone's Reduce Motion setting on, the thing appears in its final place, fully drawn. Nothing waits at opacity 0 for an animation that will never run.
- **The setting takes effect at once**, both ways, with the app open. `ThemeProvider` passes a change on to Reanimated, so your own animations follow it too.
- **Three springs, and no others.** `spring.press` for a control coming back after a press, `spring.move` for something changing place, `spring.arrive` for something new. Only an arrival overshoots, once and slightly (`SETTLE`, a damping ratio of 0.78). Nothing bounces.
- **A spring where a finger is involved.** It can be caught half way and sent somewhere else, and it can take on the finger's speed (`velocity`).
- **What arrives with a movement leaves with one**, and quicker: `duration.leave`, 160 ms.
- **The more often something happens, the smaller its movement.**
  - A save animates in under 200 ms (`duration.quick`, 180 ms).
  - A sheet or tab change takes 250 to 400 ms (`duration.sheet`, 280 ms).
  - A once-a-day change is a 600 to 800 ms colour fade with no movement (`duration.fade`, 700 ms).
- **Every haptic comes with a change on screen**, because Low Power Mode silences haptics.
- **No sound of its own** unless the person switches it on.

## How the components do it

| Component | With motion | With Reduce Motion |
|---|---|---|
| Toast | Rises with the spring; its badge grows in; a line shrinks to show the time left (not while a screen reader is on). It drops away in 160 ms, also when another takes its place | Appears in place and goes at once; no shrinking line |
| Toast swipe | Follows the finger down or sideways, then leaves as fast as it was thrown; let go too soon and it springs back, and can be caught on the way | Still follows the finger; leaves or returns with no animation |
| ChoiceSheet and ActionSheet | Slides up in 280 ms as the page dims. Left without a choice, it slides back down, or follows a finger that drags it down. A choice closes it at once | Comes and goes at once. It still follows a finger |
| A pressed block, card, tile, button or chip | Fades a little and shrinks to 0.97 in 90 ms, then springs back | Only fades, at once |
| A pressed segment | Fades | Fades, at once |
| Choosing a segment | The fill slides to it, and can be sent elsewhere half way | The fill is there at once |
| Skeleton | Slowly fades between full and lighter, over and over | Still, fully drawn |
| GroupRow swipe | Follows the finger, slides away | Still follows the finger, settles at once |
| Rows of a ListGroup that can be removed | A removed row fades in 160 ms and the rest slide into place in 280 ms | They change places at once |
| GlidingRow | A row of a list sorted again slides to its place in 280 ms; one that `leaps` fades out and comes back there | It is there at once |
| StandsStill | On iPhone, slides against a sheet that changes height, so it stays where it is | The same, as the phone slides the sheet either way |
| Disclosure's arrow | Turns to point up in 180 ms | Points up at once |
| Disclosure, FormError and `Reveal` | What appears fades in, in 180 ms; it goes at once | It is there at once |
| Meter | The bar moves to its new length in 180 ms | Drawn at its new length at once |
| Spinner | Turns | Three still dots of the same size |
| Breathing | Swells and falls, 1.8 seconds each way, while something is timed; eases to rest in 400 ms | Still |
| Highlight | The page slides to the thing just added; an outline fades in, holds and fades out within 2 seconds | The page jumps to it; the outline is there for the same 2 seconds |
| Screen and the keyboard | The page eases up with the keyboard on iPhone, and a focused field scrolls into view | The page moves at once; the field is shown with no scroll animation |
| BlockGrid | A lifted card follows the finger and the others slide aside | The card still follows the finger; the others move with no slide (Reanimated's own Reduce Motion handling) |
| A card added to a BlockGrid | The page slides until the card is in sight | The page jumps there |

Charts, timelines and figure cards do not animate. People look at them often, so by the rule above they do not move at all.

## Do and don't

**Do**
- Show the new state at once, then let the movement follow. After a save, the figure already shows the new value.
- Move only what changed.
- Use the names in `duration` and `spring`; do not invent timings.
- Pair every haptic with a change on screen.

**Don't**
- Bounce, shake, pulse to draw attention, or loop anything but a loading placeholder, a `Spinner`, or the picture of something being timed (`Breathing`).
- Animate a list each time it is opened, or count a figure up from zero.
- Make anyone wait for an animation before they can tap.
- Hide content at opacity 0 until an animation runs: with Reduce Motion on it would never appear.

## Things that are pressed

Every charlie control answers a finger as it lands. For a control of your own, use `Press`:

```tsx
<Press accessibilityRole="button" style={look} onPress={water}>{children}</Press>
```

- `fade` is how far it fades, from `pressFade`: large surfaces least.
- `shrink: false` is for a part of a larger control or a row of a list, which would come away from its neighbours.
- The tap is never held up. Only the look waits for the spring.
- `usePress()` gives the same as props and a style, for an `AnimatedPressable` that needs more than that.

<!-- example: press -->

## Content that appears

`Reveal` fades in what a choice brings, such as the amounts once a kind is picked:

```tsx
<Reveal open={kind === 'water'}><AmountChips /></Reveal>
```

<!-- example: reveal -->

It never animates its height. A sheet already grows to fit what is in it, and two movements at once would fight. It goes at once, as what is below takes its place straight away.

## Something being timed

`Breathing` swells its picture a little and lets it back while a timer runs, so a glance tells that it does:

<!-- example: breathing -->

```tsx
<Breathing on={running}><Mark area="water" size={64} /></Breathing>
```

| Prop | Type | Default | Use |
|---|---|---|---|
| `on` | `boolean` | required | Whether something is being timed. When it turns false the picture eases back to rest. |
| `swell` | `number` | `0.04` | How much it grows: 0.04 is 4%. |
| `tip` | `number` | `0` | How many degrees it turns as it grows. |
| `children` | `ReactNode` | required | The picture. |

It never moves with Reduce Motion on, so show the running time in words as well. Use it on one thing on a page.

## Writing an animated component

Use Reanimated's layout animations, and read the Reduce Motion setting with `useStill()`. It follows the setting as it is switched, while Reanimated's own `useReducedMotion()` keeps the value the app started with:

```tsx
const still = useStill();
return (
  <Animated.View entering={still ? undefined : FadeInDown.springify(spring.arrive.duration).dampingRatio(spring.arrive.dampingRatio)}>
    {children}
  </Animated.View>
);
```

For anything you animate by hand, such as a progress line, skip the animation when `still` is true and draw the final state.

Then test both versions. Render once with Reduce Motion off and once with it on, and check that the still version is complete. `motion-test.tsx` in charlie's tests shows how.
