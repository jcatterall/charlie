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
