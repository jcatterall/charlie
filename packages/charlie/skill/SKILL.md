---
name: charlie-design
description: Design and UX rules for apps built with the charlie design system (@jcatterall/charlie, "Soft Blocks"). Use this whenever you add, change, review or mock up anything a person sees or touches in an app that depends on @jcatterall/charlie - a screen, a sheet, a form, a list, an empty page, a toast, a colour, spacing, type, an icon, a shape, button or error wording, dark mode, motion or accessibility - even if the request only says "add a feature" or "tidy this screen" and never mentions design. Also use it when adding a component or an area to charlie itself.
---

<!-- charlie-version: {{version}} -->

# charlie design rules

This skill matches charlie {{version}}. If the app's `package.json` has a different `@jcatterall/charlie` version, run `npx charlie skill` to update it before relying on it.

Charlie is a mobile-first design system for Expo apps on iPhone and Android: soft coloured blocks, one shape per kind of thing, two typefaces, pill buttons and a dim dark mode. The full docs are in `references/`, one file per topic; read the one you need rather than guessing.

| Working on | Read first |
|---|---|
| A whole new screen | `references/screen-patterns.md` (a list with add, a form sheet, a details page, a dashboard) |
| A form or sheet | `references/forms.md` |
| A figure, chart or list of figures | `references/data-display.md`, `references/components/figures-and-charts.md` |
| Any words on screen | `references/wording.md` |
| A toast, error, banner or loading state | `references/giving-feedback.md` |
| A page with nothing on it | `references/empty-states.md` |
| Spacing, density, large text | `references/layout.md` |
| A colour or an area | `references/colour.md`, `references/areas-and-shapes.md` |
| Anything that moves | `references/motion.md` |
| The overview | `references/design-language.md` |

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
| A list of like rows | `ListGroup` of `GroupRow` or `ListRow`; `Disclosure` for a row that opens detail in place |
| Events in order, past or to come | `Timeline` of `TimelineItem`, with `TimelineNow` between |
| Actions | `Button` (`primary`, `secondary`, `quiet`, `danger`, `destructive`), `IconButton`; `ActionSheet` for the rest, from a "More" button |
| Pick one of a few | `Chip` in `ChipGroup`, `Segmented`, `Tile` with `selected`, `ChoiceList` |
| On or off | `SwitchRow` |
| Typing | `TextField` (required: `title` above; `optional`: named inside); `SearchField` to filter a list |
| A day this week | `WeekStrip`, with `Pager` to change week |
| A number | `Stepper`, `StepperRow` |
| A form is missing something | `FormError` above the main button |
| Something happened | `useToast()` with `area` and `undo` |
| Ask before a permanent delete | `useConfirm()` |
| An app-wide state | `WarningBanner` in `Screen banner` |
| Part of a page needs dealing with | `Notice` (`info`, `ok`, `warn`, `danger`) |
| First load | `Skeleton`; a short wait: `Spinner` |
| Nothing to show | `EmptyState` |
| A quiet line, steps, small figures | `IconLine`, `StepList`, `Fact` in `FactRow` |
| One figure | `FigureCard`, always with its `comparison` |
| Progress against the person's own goal | `Meter` |
| Parts of a whole | `SplitBar` |
| Figures over time | `BarChart` on a `Card`, with `ChartLegend`, and a list of the same figures |
| Spans along a day or other stretch | `RangeBar` |
| A person | `Avatar`, `AvatarStack`, with the name in words nearby |
| A small label | `Tag` |

## Behaviour

- **One way to do each thing.** Before adding a control, find how the app already does that job and do it the same way: one Add at the top right, one close button, one way to ask, one noun for each thing.
- **No "Are you sure?" for everyday actions.** Do it, then show a toast with Undo for 8 seconds. Only a permanent delete or a choice of scope asks, with `useConfirm` or `ChoiceSheet`, never `Alert`.
- **Save is always enabled.** Tapped with something missing, the form stays open and `FormError` says what to do.
- **The main action sits at the bottom**, within reach of a thumb. Long forms pin it in `Screen footer`.
- **Close forms through one helper** that knows where to go when nothing is behind (a form opened from a link), never bare `router.back()`.
- **Restyle, never rearrange.** A visual change does not move controls.
- **Nothing draws its first frame from a guess.** A remounted screen starts from the last value read.

## Forms

Top to bottom: `SheetHeader`; the one choice that matters, large (`Tile` or `Stepper`); optional details as `Chip`s in `Section`s; when, then a note; `FormError`; one primary `Button` named for what it does; when editing, a quiet `danger` delete under it.

- **A required field's label sits above the box; an optional one is named inside it.** Never "(optional)", never an example value.
- **Defaults make the common case open, tap, save**: the time is "Now", a figure starts at the last one used.
- **On save**: save, close, then a toast that says what happened, with `undo`. If it fails, stay open, keep what was typed, and say "Could not save".

## Figures and charts

- **A figure never stands alone.** Give `FigureCard` its `comparison`: the person's usual figure or the period before ("Was 19"), in muted text. Pass `null` only when nothing can be compared; with under three days of history say "Not enough history yet".
- **Never colour a figure as good or bad**, and never add words such as "Low" or "Great". An arrow (`direction`) only says which way it moved.
- **Compare like with like**: a day that is not over against earlier days up to the same time.
- **A guess never outranks a fact**: `soft`, worded "Around…", never larger.
- **Every chart can be read without seeing it**: a whole sentence as each bar's `detail`, a `label` sentence for a `RangeBar`, and the same figures as a `ListGroup` on the page.
- **One scale a chart**; a period that is not over is `partial` (a dashed outline), never paler.
- **Write each value one way**, from one helper: "2h 44m", "Today, 14:00", "4.9 a day".

## Empty pages

`EmptyState` with what is missing and for when ("No plants yet", "Nothing watered this week"), one short dry line, and the button that adds it. Never sample entries, an empty chart, rows of zeros, or what the person has not done. An empty section inside a full page is one muted line.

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
- **Text scales and wraps.** Never cut it off with an ellipsis or fix a height around it. A short line on a fixed card uses `oneLine`; at 1.6 times the usual size, side-by-side things stack (`useStacked`).
- **A state is a shape and words**: overdue is `TimelineItem kind="overdue"` with "Was due 08:00", never red.
- **Contrast is tested, not judged by eye**: `checkThemeContrast(theme)`.

## Motion

- **Every animation has a complete still version for Reduce Motion.** Nothing waits at opacity 0.
- **One spring, `SETTLE` (0.78)**: one small overshoot, never a bounce.
- **The more often something happens, the smaller its movement**: a save under 200 ms, a sheet 250 to 400 ms.

## Wording

British English, sentence case, 24-hour clock, no exclamation marks, no emoji. Fewer words. Details in `references/wording.md`.

| Thing | Write | Never |
|---|---|---|
| Button | What it does, two or three words: "Save plant" | "OK", "Submit", "Yes", "No" |
| Toast | What happened, with the thing's name: "Basil watered" | "Success!" |
| Error | Starts "Could not": "Could not save" | A raw error or code |
| Form error | What to do: "Enter a name" | "Name is required" |
| Empty page | What is missing and for when: "No plants yet" | "You haven't added any" |
| Timing | A plain fact: "Was due 08:00" | "Overdue", "late", "missed", a growing count |
| Question | The action, then what happens: "Delete this plant?" | "Are you sure?" |

Use one noun for each thing on every screen, button and toast.

## Checking the work

1. Run the app's tests, type check and lint.
2. Look at the change on an iPhone simulator and an Android emulator, in light and dark, at the largest text size, with Reduce Motion on and with VoiceOver or TalkBack.
3. Say what you could not check, rather than assuming it works.

## The app's own rules

The app may have its own design skill (for example `.claude/skills/<app>-design/`). Its rules add to these and win where they are more specific.
