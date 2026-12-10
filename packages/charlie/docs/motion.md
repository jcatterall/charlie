# Motion

Motion in charlie is small, quick and optional. It says that something happened; it never decorates.

## Rules

- **Every animation has a complete still version.** With the phone's Reduce Motion setting on, the thing appears in its final place, fully drawn. Nothing waits at opacity 0 for an animation that will not run.
- **One spring, `SETTLE`.** A damping ratio of 0.78: one small overshoot, never a bounce.
- **The more often something happens, the smaller its movement.** A save animates in under 200 ms (`duration.quick`); a sheet or tab change takes 250 to 400 ms (`duration.sheet`); a once-a-day change is a 600 to 800 ms colour fade with no movement (`duration.fade`).
- **Every haptic comes with a change on screen**, because Low Power Mode silences haptics.
- **No sound of its own** unless the person switches it on.

## How the components do it

| Component | With motion | With Reduce Motion |
|---|---|---|
| Toast | Rises with the spring; its badge pops in; a line drains to show the time left | Appears in place; no draining line |
| ChoiceSheet | Fades in and slides up in 280 ms | Appears in place |
| Skeleton | Breathes gently | Still, fully drawn |
| GroupRow swipe | Follows the finger, slides away | Still follows the finger, settles at once |
| ActionSheet | Fades in and slides up in 280 ms | Appears in place |
| Disclosure | Its detail fades in, in 180 ms | The detail is there at once |
| Meter | The bar moves to its new length in 180 ms | Drawn at its new length at once |

Charts, timelines and figure cards do not animate. They are read often, so by the rule above they do not move at all.

## Do and don't

**Do**
- Show the new state at once, then let the movement follow. After a save, the figure is already the new one.
- Move only what changed.
- Use `duration.quick`, `duration.sheet` and `duration.fade`, and the `SETTLE` spring; do not invent timings.
- Pair every haptic with a change on screen.

**Don't**
- Bounce, shake, pulse to draw attention, or loop anything but a loading placeholder.
- Animate a list each time it is opened, or count a figure up from zero.
- Make anyone wait for an animation before they can tap.
- Hide content at opacity 0 until an animation runs: with Reduce Motion on it would never appear.

## Writing an animated component

Use Reanimated's layout animations and read the setting with `useReducedMotion()`:

```tsx
const still = useReducedMotion();
return (
  <Animated.View entering={still ? undefined : FadeInDown.springify().dampingRatio(SETTLE)}>
    {children}
  </Animated.View>
);
```

For anything driven by hand, such as a progress line, skip the animation when `still` is true and draw the final state. Then test both: render once with Reduce Motion off and once with it on, and check the still version is complete. `motion-test.tsx` in charlie shows how.
