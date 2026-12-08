---
name: charlie-design
description: Design and UX rules for apps built with the charlie design system (@jcatterall/charlie, "Soft Blocks"). Use this whenever you add, change, review or mock up anything a person sees or touches in an app that depends on @jcatterall/charlie - a screen, a sheet, a form, a list, an empty page, a toast, a colour, spacing, type, an icon, a shape, button or error wording, dark mode, motion or accessibility - even if the request only says "add a feature" or "tidy this screen" and never mentions design. Also use it when adding a component or an area to charlie itself.
---

<!-- charlie-version: {{version}} -->

# charlie design rules

This skill matches charlie {{version}}. If the app's `package.json` has a different `@jcatterall/charlie` version, run `npx charlie skill` to update it before relying on it.

Charlie is a mobile-first design system for Expo apps on iPhone and Android: soft coloured blocks, one shape per kind of thing, two typefaces, pill buttons and a dim dark mode. The full docs are in `references/`, one file per topic; read the one you need rather than guessing.

## The one rule that matters most

**Screens only compose charlie components. They never style anything themselves.** The app's lint config (`@jcatterall/charlie/eslint`) fails a screen that imports `View`, `Text`, `Pressable`, `ScrollView`, `StyleSheet` or another drawing primitive from `react-native`, passes a `style` prop, or writes a colour such as `'#FFAA00'`.

When a screen needs a look that does not exist:

1. Check `references/components/` and `references/roadmap.md`; it may exist or be planned.
2. If it is general, add it to charlie (with a test, a docs page and a changelog line), not to the app.
3. If it is truly particular to one app, add it to the app's own UI layer, built from charlie's tokens and `useColors()`.

Never weaken the lint rule or add a disable comment.

## Areas

An **area** is one kind of thing the app tracks or shows. It has a block colour, a mark colour and a shape, set in the app's `createTheme` call (usually `src/theme.ts`). Screens only name the area: `<Block area="water">`, `toast({ area: 'water' })`, `<GroupRow area="water">`, `<Screen area="water">`. Never pass colours for an area. The app's own shapes are named once in the theme's `shapes` and used by name (`shape="kettle"`); never `require` a PNG in a screen. To add an area, see `references/areas-and-shapes.md`; the app's contrast test then checks it.

## Choosing a component

| Need | Component |
|---|---|
| A page, sheet or form | `Screen` (`tabs`, `sheet`, or `modal` with `header` and `footer`; `area` for a form about one area) |
| A title | `Header` (page), `SheetHeader` (sheet or form, always with its close button) |
| A titled group | `Section` |
| Text | `Text` with `variant` and `tone`; never a font size, weight or colour in a style |
| Layout | `Stack`, `Row`, `Grow` |
| A surface for mixed content or a chart | `Card` |
| Something to tap or glance at, in an area's colour | `Block` with `BlockTitle` |
| An area's shape | `Mark`, or `MarkBadge` on a patch of its colour |
| A list of like rows | `ListGroup` of `GroupRow` or `ListRow` |
| Actions | `Button` (`primary`, `secondary`, `quiet`, `danger`, `destructive`), `IconButton` |
| Pick one of a few | `Chip` in `ChipGroup`, `Segmented`, `Tile` with `selected`, `ChoiceList` |
| On or off | `SwitchRow` |
| Typing | `TextField` (required: `title` above; `optional`: named inside) |
| A number | `Stepper`, `StepperRow` |
| A form is missing something | `FormError` above the main button |
| Something happened | `useToast()` with `area` and `undo` |
| Ask before a permanent delete | `useConfirm()` |
| An app-wide state | `WarningBanner` in `Screen banner` |
| First load | `Skeleton`; a short wait: `Spinner` |
| Nothing to show | `EmptyState` |
| A quiet line, steps, figures | `IconLine`, `StepList`, `Fact` in `FactRow` |
| A small label | `Tag` |

## Behaviour

- **No "Are you sure?" for everyday actions.** Do it, then show a toast with Undo for 8 seconds. Only a permanent delete or a choice of scope asks, with `useConfirm` or `ChoiceSheet`, never `Alert`.
- **Save is always enabled.** Tapped with something missing, the form stays open and `FormError` says what to do.
- **The main action sits at the bottom**, within reach of a thumb. Long forms pin it in `Screen footer`.
- **Close forms through one helper** that knows where to go when nothing is behind (a form opened from a link), never bare `router.back()`.
- **Restyle, never rearrange.** A visual change does not move controls.
- **Nothing draws its first frame from a guess.** A remounted screen starts from the last value read.

## Look

- **Colours come from `useColors()`, called inside the component.** A colour held outside a component stays light for ever.
- **Text on a block is ink or muted**, never the mark colour.
- **One accent colour.** An area colour never stands in for it.
- **Blocks are for things you tap or glance at.** Charts stay on a `Card` with a `MarkBadge`.
- **Corners and shadows come from the theme**: `useTheme().radius` and `useTheme().elevation`, inside the component, never the `radius` table, because a theme may change them. In Soft Blocks, cards and blocks are 28, sheets 34, buttons and chips pills; an inner corner is the outer radius minus the gap.
- **Dark mode is dim, never black.** Check every change in both schemes.
- **Weights are font files.** Use `Text weight`; never `fontWeight`. A theme whose face is `'system'` gets its weights from `textStyle`, not from a screen.

## Accessibility (WCAG 2.2 AA)

- **48-point touch targets.** A smaller control uses `hitSlop` to reach 48.
- **Colour is never the only signal.** Add an outline, a tick, a shape or a word.
- **Every tappable thing has a role and a label that makes sense alone**: "More water", not "+".
- **Text scales and wraps.** Never cut it off with an ellipsis or fix a height around it.
- **Contrast is tested, not judged by eye**: `checkThemeContrast(theme)`.

## Motion

- **Every animation has a complete still version for Reduce Motion.** Nothing waits at opacity 0.
- **One spring, `SETTLE` (0.78)**: one small overshoot, never a bounce.
- **The more often something happens, the smaller its movement**: a save under 200 ms, a sheet 250 to 400 ms.

## Wording

British English, sentence case, 24-hour clock, no exclamation marks, no emoji. Buttons say what they do ("Save entry"); toasts say what happened ("Entry saved"); errors start "Could not". Fewer words. Never tell people they are late or behind. Details in `references/wording.md`.

## Checking the work

1. Run the app's tests, type check and lint.
2. Look at the change on an iPhone simulator and an Android emulator, in light and dark, at the largest text size, with Reduce Motion on and with VoiceOver or TalkBack.
3. Say what you could not check, rather than assuming it works.

## The app's own rules

The app may have its own design skill (for example `.claude/skills/<app>-design/`). Its rules add to these and win where they are more specific.
