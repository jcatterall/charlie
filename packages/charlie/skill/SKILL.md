---
name: charlie-design
description: Design and UX rules for apps built with the charlie design system (@jcatterall/charlie, "Soft Blocks"). Use this whenever you add, change, review or mock up anything a person sees or touches in an app that depends on @jcatterall/charlie - a screen, a sheet, a form, a list, an empty page, a toast, a colour, spacing, type, an icon, a shape, button or error wording, dark mode, motion or accessibility - even if the request only says "add a feature" or "tidy this screen" and never mentions design. Also use it when adding a component or an area to charlie itself.
---

<!-- charlie-version: {{version}} -->

# charlie design rules

This skill matches charlie {{version}}. If the app's `package.json` has a different `@jcatterall/charlie` version, run `npx charlie skill` to update the skill before you rely on it.

Charlie is a mobile-first design system for Expo apps on iPhone and Android: soft coloured blocks, one shape per kind of thing, two typefaces, pill buttons and a dim dark mode. The full docs are in `references/`, one file per topic. Read the one you need rather than guessing.

| Working on | Read first |
|---|---|
| A whole new screen | The essence below, then `references/screen-patterns.md` (a list with add, a form sheet, a details page, a dashboard; a photo at the top of a page, a reorder mode, a start page, a free-limit sheet) |
| Moving to a newer version of charlie | `references/upgrading.md` |
| Moving an existing app onto charlie, or redesigning one | `references/migrating.md`, and "What to cut, and what to keep" in `references/design-language.md` |
| A form or sheet | `references/forms.md` |
| Cards a person arranges: the grid, its rules and the edit bar | `references/components/grid.md` |
| A figure, chart or list of figures | `references/data-display.md`, `references/components/figures-and-charts.md` |
| Any words on screen | `references/wording.md` |
| A toast, error, banner or loading state | `references/giving-feedback.md` |
| A page with nothing on it | `references/empty-states.md` |
| A home-screen widget (iPhone or Android) | `references/widgets.md`, and `@jcatterall/charlie/widgets` for its colours, shapes and fonts |
| Notes people write: the list, the editor, saving as they type | `references/components/notes.md`, and `@jcatterall/charlie/notes` for the editor |
| Spacing, density, large text | `references/layout.md` |
| A colour or an area | `references/colour.md`, `references/areas-and-shapes.md` |
| Anything that moves | `references/motion.md` |
| The overview | `references/design-language.md` |

## The essence: read this before building any screen

Soft Blocks is simple, soft and blocky: few things on a screen, each large, and nothing that asks to be read. Using the components is not enough, because a screen made only of charlie components can still be cluttered. First decide what the screen holds, using these twelve rules. Each rule's reason, and a check you can make from a screenshot, are in `references/design-language.md`. Cite the rules by number.

1. **Few things, each large.** A first screenful is a title, at most three blocks, at most one control that changes the view, and the start of one list. Six kinds of thing above the fold is too many.
2. **A big title with at most one action pill** (`Header`, `right`), or one "More" `IconButton` on a page about one thing.
3. **A few blocks to glance at or tap, then one list.** A `Block` is a label, one large figure and one muted line. One kind of row on a page, and no card inside a card.
4. **A dashed `MoreButton` under a list adds to it or shows the rest**, when the page has several lists or the pill adds something else. Never two ways to add to one list.
5. **Say each thing once.** No fact, figure or setting twice on a screen, and one home for it in the app.
6. **Three to five tabs, in the phone's own tab bar** (`NativeTabs`).
7. **A sheet fits what it holds**: the area's header block with the round close, two or three fields, one large button. No Cancel. Only a search is full height.
8. **A sheet's main button is named for what it does**: "Mark done", "Start", never "OK" or "Continue".
9. **The one action of a screen or mode is the primary button**, even "Done". Never two primaries.
10. **A sheet's header does not repeat its first row.**
11. **A second line is two or three tags joined by " · ", never a sentence**: "Back border · Until 6 Mar". A verb or a full stop there is a fault.
12. **Nothing explains, sells or comments on the app**: no banners, offers, primers, tips, recaps or "how this works". After an action, a toast with Undo is the whole recap. The only exceptions are one `WarningBanner`, a `Notice` for something to deal with, and a `Disclosure` for detail few people need.

**Before cutting a feature, ask these questions:**

1. Does the person do it (keep it), or does the app say it unasked (cut it)?
2. Without it, is someone stuck, slower or made to enter something untrue? If so, keep it.
3. Is it the person's own data to arrange? If so, keep it.
4. Keep what stays in the least room it can take.

List every cut for the app's owner, and put back what they ask for.

## The one rule that matters most

**Screens only put charlie components together. They never style anything themselves.** The app's lint config (`@jcatterall/charlie/eslint`) fails a screen that does any of these:

- imports `View`, `Text`, `Pressable`, `ScrollView`, `StyleSheet` or another drawing primitive from `react-native`;
- passes a `style` prop;
- writes a colour such as `'#FFAA00'`.

When a screen needs a look that does not exist:

1. Check `references/components/` and `references/roadmap.md`. It may already exist, or be planned.
2. If other apps could use it, add it to charlie (with a test, a docs page and a changelog line), not to the app.
3. If only this app needs it, add it to the app's own UI layer, built from charlie's tokens and `useColors()`.

Never weaken the lint rule or add a disable comment.

## Areas

An **area** is one kind of thing the app tracks or shows, such as watering in a gardening app. It has a block colour, a mark colour and a shape, in both light and dark, set in the app's `createTheme` call (usually `src/theme.ts`).

- **Screens only name the area**: `<Block area="water">`, `toast({ area: 'water' })`, `<GroupRow area="water">`, `<Screen area="water">`. Never pass colours for an area.
- **The app's own shapes are named once** in the theme's `shapes`, then used by name (`shape="kettle"`). Never `require` a PNG in a screen.
- **To add an area**, see `references/areas-and-shapes.md`. The app's contrast test then checks it.

## Choosing a component

| Need | Component |
|---|---|
| A page, sheet or form | `Screen` (`tabs`, `sheet`, or `modal` with `header` and `footer`; `area` for a form about one area; `loading` while its content is read) |
| A title | `Header` (page), `SheetHeader` (sheet or form, always with its close button) |
| A titled group | `Section` |
| Text | `Text` with `variant` and `tone`; never a font size, weight or colour in a style. A botanical name is `RichText` runs, the genus and species `italic: true`, passed to `Text` or a row's `title`/`subtitle` |
| Layout | `Stack`, `Row`, `Grow` |
| A surface for mixed content or a chart | `Card` |
| Something to tap or glance at, in an area's colour | `Block` with `BlockTitle`; `actions` offers a screen reader its inner button and long press |
| Cards a person arranges on a home page | `BlockGrid` of `BlockCard`s (`ListCard` for a short list), with `EditBar` while editing; cards move by dragging only, and a screen reader moves them with "Move earlier" and "Move later" |
| A thing with no picture of its own | `shape="dot"` on any `shape` prop |
| An area's shape | `Mark`, or `MarkBadge` on a patch of its colour |
| A list of like rows | `ListGroup` of `GroupRow` (with `image` for a row's photo, `trailing` for a small button at its end, `chevron={false}` when its tap adds rather than opens) or `ListRow`; `Disclosure` for a row that opens detail in place |
| A row that adds to a list or grid, or opens the rest of it | `MoreButton` (`icon="more"` for "View more") |
| A few places to go, on a menu sheet | `MenuTile` |
| A photo with a caption | `PhotoTile`, in a `PhotoGrid` for several |
| Events in order, past or to come | `Timeline` of `TimelineItem`, with `TimelineNow` between |
| Actions | `Button` (`primary`, `secondary`, `quiet`, `danger`, `remove`, `destructive`, `ok`, `warn`; `icon` for a symbol before the words; `loading` while its action is under way), `IconButton`; `ActionSheet` for the rest, from a "More" button |
| Pick one of a few | `Chip` in `ChipGroup`, `Segmented`, `Tile` with `selected` (and `image` to choose by photo), `ChoiceList` |
| A colour or a picture for something the person makes | `AreaPicker`, `ShapePicker` |
| On or off | `SwitchRow`: a filled row on its own, never inside a `ListGroup` |
| A setting's name beside its control | `SettingRow` |
| Typing | `TextField` (required: `title` above; `optional`: named inside); `SearchField` to filter a list; `AutoSaveField` for a field that saves on its own, with no Save button |
| A day this week | `WeekStrip`, with `Pager` to change week |
| A day in a month | `MonthGrid` |
| The days of the week something happens on | `DayPicker` |
| A number | `Stepper` (always with a `label` naming what it sets; `less` and `more` for what one tap does), `StepperRow` |
| A form is missing something | `FormError` above the main button, and `Needed` round what is missing on a form that scrolls |
| Something happened | `useToast()` with `area` and `undo` |
| Ask before a permanent delete | `useConfirm()` |
| An app-wide state | `WarningBanner` in `Screen banner` |
| Part of a page needs dealing with | `Notice` (`info`, `ok`, `warn`, `danger`) |
| First load | `Skeleton`; a short wait: `Spinner` |
| Nothing to show | `EmptyState` |
| A quiet line, steps, small figures | `IconLine`, `StepList`, `Fact` in `FactRow`; `Hint` for the muted line under a control |
| One figure | `FigureCard`, always with its `comparison` |
| Progress against the person's own goal | `Meter` |
| Parts of a whole | `SplitBar` |
| Figures over time | `BarChart` on a `Card`, with `ChartLegend`, and a list of the same figures; `MiniBars` for a week of small bars on a full-width card |
| One measure over time, taken now and then | `LineChart` on a `Card`, and a list of the same figures |
| Several figures for each day | `DayTable` |
| Spans along a day or other stretch | `RangeBar` |
| A person | `Avatar`, `AvatarStack`, with the name in words nearby |
| Everybody who shares something | `PeopleCard`; without `onPress` and `onAdd` it can only be read |
| What somebody may and may not do | `CanList` |
| A small label | `Tag` |

## Behaviour

- **One way to do each thing.** Before adding a control, find how the app already does that job, and do it the same way: one Add at the top right, one close button, one way to ask, one noun for each thing.
- **No "Are you sure?" for everyday actions.** Do the action, then show a toast with Undo for at least 8 seconds. Only a permanent delete or a choice of scope ("This plant or all basil?") asks first, with `useConfirm` or `ChoiceSheet`, never `Alert`.
- **Save is always enabled.** If it is tapped with something missing, the form stays open and `FormError` says what to do.
- **The main action sits at the bottom**, within reach of a thumb. Long forms pin it in `Screen footer`.
- **Close forms through one helper** that knows where to go when there is no screen behind the form (for example, a form opened from a link). Never call bare `router.back()`.
- **Restyle, never rearrange.** A visual change does not move controls.
- **Nothing draws its first frame from a guess.** When a screen mounts again, it starts from the last value it read, not a placeholder.

## Forms

A form holds, from top to bottom:

1. `SheetHeader`.
2. The one choice that matters, large (`Tile` or `Stepper`).
3. Optional details as `Chip`s in `Section`s.
4. When, then a note.
5. `FormError`, then one primary `Button` named for what it does. When editing, a quiet `danger` delete goes under it.

- **A required field's label sits above the box; an optional one is named inside it.** Never "(optional)", never an example value.
- **Defaults make the common case open, tap, save**: the time is "Now", and a figure starts at the last one used.
- **On save**: save, close, then show a toast that says what happened, with `undo`. If saving fails, stay open, keep what was typed, and say "Could not save".

## Figures and charts

- **A figure never stands alone.** Give `FigureCard` its `comparison`: the person's usual figure or the period before ("Was 19"), in muted text. Pass `null` only when nothing can be compared. With under three days of history, say "Not enough history yet".
- **Never colour a figure as good or bad**, and never add words such as "Low" or "Great". An arrow (`direction`) only says which way it moved.
- **Compare like with like**: compare a day that is not over with earlier days up to the same time (today until 14:00 against last Tuesday until 14:00).
- **A guess never outranks a fact**: show an estimate with `soft`, worded "Around…", and never larger than the facts beside it.
- **Every chart can be read without seeing it**: give each bar a whole sentence as its `detail`, give a `RangeBar` a `label` sentence, and put the same figures in a `ListGroup` on the page.
- **One scale for each chart.** A period that is not over is `partial` (a dashed outline), never paler.
- **Write each value one way**, from one helper: "2h 44m", "Today, 14:00", "4.9 a day".

## Empty pages

Use `EmptyState` with what is missing and for when ("No plants yet", "Nothing watered this week"), one short plain line, and the button that adds it. Never show sample entries, an empty chart or rows of zeros, and never say what the person has not done. An empty section inside a full page is one muted line.

## Look

- **Colours come from `useColors()`, called inside the component.** A colour read outside a component keeps its light-mode value when the phone switches to dark. A `ThemeProvider` inside another keeps the outer one's scheme.
- **Text on a block is ink or muted**, never the mark colour.
- **One accent colour.** An area colour never stands in for it.
- **Blocks are for things you tap or glance at.** Charts stay on a `Card` with a `MarkBadge`.
- **Corners and shadows come from the theme**: `useTheme().radius` and `useTheme().elevation`, inside the component. Never use the `radius` table, because a theme may change them. In Soft Blocks, cards and blocks have a 28-point corner, sheets 34, and buttons and chips are pills. An inner corner is the outer radius minus the gap.
- **Dark mode is dim, never black.** Check every change in both schemes.
- **Weights are font files.** Use `Text weight`, never `fontWeight`. A theme whose face is `'system'` gets its weights from `textStyle`, not from a screen.

## Accessibility (WCAG 2.2 AA)

- **48-point touch targets.** A smaller control uses `hitSlop` to reach 48.
- **Colour is never the only signal.** Add an outline, a tick, a shape or a word.
- **Every tappable thing has a role and a label that makes sense alone**: "More water", not "+".
- **Only controls are buttons.** A row or block with no `onPress` is one plain stop that a screen reader reads as a sentence. Never make it a disabled button.
- **A swipe is never the only way.** `GroupRow onRemove` also offers Remove as a screen-reader action.
- **Leave the keyboard to `Screen`.** It pads the page, keeps a pinned footer above the keyboard, and scrolls a focused field into view. Never add a `KeyboardAvoidingView`.
- **Keep a `GestureHandlerRootView` at the app's root.** Toasts are swiped away, rows swiped to remove and grid cards dragged through it.
- **Text scales and wraps.** Never cut it off with an ellipsis or fix a height around it. No `numberOfLines` limits. `NoteRow` is the one exception, inside charlie.
- **A short line on a card of fixed height uses `useOneLine()`.** It shrinks the line to fit at usual text sizes and lets it wrap at the largest.
- **At 1.6 times the usual text size, side-by-side things stack** (`useStacked`).
- **A state is a shape and words**: overdue is `TimelineItem kind="overdue"` with "Was due 08:00", never red.
- **Contrast is tested, not judged by eye**: `checkThemeContrast(theme)`.

## Motion

- **Every animation has a complete still version for Reduce Motion.** Nothing waits at opacity 0 for an animation that never runs. Read the setting with `useStill()`, never Reanimated's `useReducedMotion()`, which keeps the value the app started with.
- **Three springs**: `spring.press` for a control coming back, `spring.move` for a change of place, `spring.arrive` for something new. Only an arrival overshoots, once. Lengths come from `duration`; never write one by hand.
- **Do not write your own**: `Press` for a control that is pressed, `Reveal` for what a choice brings, `Highlight` for the thing just added, `Breathing` for something being timed, `useStillRows` for a list that a tap sorts again, and `GlidingRow` for its rows. For a choice that adds to a sheet, turn the sheet's slide off (`sheetResizeAnimationEnabled: false`).
- **Nothing waits for a movement.** Act on the tap at once; what is leaving takes no more taps.
- **The more often something happens, the smaller its movement**: a save animates in under 200 ms, a sheet in 250 to 400 ms.

## Wording

British English, sentence case, 24-hour clock, no exclamation marks, no emoji. Use as few words as will do. Details are in `references/wording.md`.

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
2. Check a screenshot of each changed screen against the twelve rules of the essence.
3. Look at the change on an iPhone simulator and an Android emulator, in light and dark, at the largest text size, with Reduce Motion on and with VoiceOver or TalkBack. After a change to anything shared, look at both platforms again.
4. On the web, screenshot the window and scroll. A full-page capture shows sticky and fading bars half drawn. See `references/linting-and-testing.md`.
5. Say what you could not check, rather than assuming it works.

## The app's own rules

The app may have its own design skill (for example `.claude/skills/<app>-design/`). Its rules add to these, and win where they are more specific.
