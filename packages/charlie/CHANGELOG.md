# Changelog

All notable changes to `@jcatterall/charlie` are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [semantic versioning](https://semver.org/):

- **Major** (2.0.0): a change that can break an app, such as a renamed prop, a removed component or a token whose meaning changed.
- **Minor** (1.1.0): something new that breaks nothing, such as a component, a prop, a swatch or a shape.
- **Patch** (1.0.1): a fix that changes no API, such as a contrast or spacing correction.

While the version is 0.x, a minor release may break things; each break is listed under **Changed** with what to do.

## [0.6.0] - 2026-12-31

People and what each may do, smaller buttons and tiles, and questions that match the sheet they are asked on.

### Added

- `PeopleCard`: everybody who shares something, as round faces, with a dashed circle for somebody still to come and one to add another.
- `CanList`: what somebody may and may not do, a tick or a cross beside each.
- `skip` icon: past one time and on to the next.
- `Avatar picture`: a photo or drawing in place of the initials.
- `Button kind="remove"`: red words on a fill, for a page with no form above it.
- `Pager detail`: a quiet line close under the label.
- `Tile quiet`: for the choice that is seldom made.
- `Tile art` and `Tile label`: a small drawing over a short title, and other words for a screen reader.
- `Button iconOnly`: a small round button with its icon alone, still read aloud by its label.
- `ListCard foldedTag`: a small tag beside the title while it is folded, such as how many are due.
- `useConfirm` takes `harmless`, and a `ChoiceSheet` choice `main`: the answer is the main button instead of a red one, for a question that takes nothing away.
- `Hint align`: a hint under centred content is centred too.

### Changed

- `ChoiceSheet` and `useConfirm` asked on a sheet take that sheet's colour, and its shape when there is no `message`. Give `area` to choose another. The panel has a grabber at its top.

### Fixed

- `Screen tabs` ends one gap above the tab bar on each phone. It kept a fixed 120 points, nearly all of them empty on Android, whose page already ends above its tab bar. What an app reports to `BottomOverlay` has to include any gap under its floating bar.

## [0.5.0] - 2026-12-27

Movement that answers the finger, panels that never cover the wrong page, taps, swipes and sheets that did the wrong thing, and small pieces an app had to write for itself.

### Added

- `WarningBanner floating`: the pill alone, for one laid over a page, with no strip or line behind it.
- `spring` (`press`, `move`, `arrive`), `duration.pressIn` and `duration.leave`: one shared set of speeds, so nothing writes its own.
- `ListCard icon`: a picture before the title. Two new icons, `chart` and `checklist`.
- `Segmented areas`: the area each view belongs to, whose colour it takes while chosen.
- `useStill()`: whether Reduce Motion is on, kept up to date.
- `usePress()` and `AnimatedPressable`: the shared answer to a finger, for a control of your own. `Press` is the two together.
- `Reveal open`: content that fades in when a choice brings it, for the parts of a form that come and go. `FormError` and `Disclosure` use it.
- `GroupRow onLongPress` and `longPressLabel`: what holding a row does, offered to a screen reader too. The `grip` icon marks a row that can be dragged.
- `ListGroup glide`: rows slide as others come and go. It is on by itself when a row has `onRemove`.
- `Breathing on`: a picture that swells a little and falls back while something is being timed.
- `Highlight on`: scrolls the page to a thing just added and outlines it for two seconds.
- `useStillRows(sorted)`: keeps the rows of a list that a tap sorts again where they are until the tapping stops. Its `placed(y)` is for a list that things above it come and go from: no row takes a tap for a moment after the list has moved.
- `useRaised()`: the fill of a control that stands on a block or a `fill` panel, for a control of your own.
- `PageInFront value`: tells the panels on a page whether it is the page in front. Put it round every page.
- `SlideUp`: brings a panel up from the foot of a `Modal` of your own, as `ChoiceSheet` comes.
- `keyboardLeaves()`: closes Android's keyboard before the app opens a page by itself, such as from a notification, so a sheet beneath comes back down.
- `useGivesWay(open, close)`: for a `Modal` of your own, whether it must come down because its page is covered.
- `PanelHost`: goes round a `Modal` of your own, so one an iPhone never shows does not leave the page taking no taps. `ChoiceSheet` and `ActionSheet` have it.
- `usePanelOpen()`: whether a panel is up on any page, for anything the app shows by itself, which should wait.
- `useKeyboardHeight()`: how much of the foot of the screen the open keyboard covers, for a bar of your own that floats there.
- `useOneTap(onPress)`: for a button of your own that leaves its page, so a double tap leaves once.
- `DoubleTapShield page guarded`: put it round the app, and the second tap of a double tap that opens or closes a sheet, a form or a question does nothing. It used to press what was under it. `useHoldAround(open)` and `useHoldTouches()` do the same for a panel of your own.
- `useSwapGuard(shown)`: for a button whose place is taken by another once tapped, such as Start by Pause, so a double tap does not undo itself. `useSwapGuard(shown, DOUBLE_TAP_MS)` waits 0.6 seconds, for a choice that makes its sheet taller.
- `afterListening(ms, done)`: a timer that a busy phone does not run down, for a guard of your own. `useSwapGuard` and `useStillRows` count with it, so a tap handed over late never lands on the wrong button or row.
- `useAfterTyping(onPress)`: what `Button` and `TextField` use so a save has the last letters and the last choice, for a button of your own.
- `useButtonsWaitFor(whenStill)`: for a time wheel that still turns when the finger has gone. Every `Button` waits for it, so Save keeps the time it stops on.
- `NoteEditorView`: the space round a checklist circle ticks it too, so a tap just beside it no longer misses.
- `AutoSaveField required`: an emptied box goes back to the words last saved.
- `EditBar onReset` and `resetLabel`: a quiet "Reset cards" in the bar, on a row with Done, where the bar can never cover it.
- `BlockGrid`: `removable: false` on an item that is always there, and `cardHeight` for a grid of your own cards.
- `ListCard`: a white card for a grid that is a short list at full width, and a figure and a line at half.
- `ListCard onCollapse` and `collapsed`: a tap on the full card's title folds it to its title alone, and another opens it.
- `useCardHold()`: what holding a card does, for a row of your own inside a `ListCard`. `TimelineItem`, `ListRow` and `GroupRow` have it, so holding a row starts editing and no longer opens the row.
- `GlidingRow`: goes round a row of a list that is sorted again while it is looked at. The row slides to its new place, or with `leaps` fades out and comes back in it. `useLeaping(rows)` says which rows should.
- `FormError keepsRoom`: keeps the message's room once it has gone, so nothing in a sheet moves under a finger.
- `BlockCard longPressLabel`, which offers its long press to a screen reader.
- `ClearOfToast`: wraps the buttons in a page's pinned `footer`, so the app can rest a toast above them, as `DockSpace` allows for a `dock`.
- `PageTop opened`: takes its page to the top each time `opened` changes, for a page whose content is swapped part way down.
- `EmptyState picture`: a drawing of your own, such as an illustration or a mascot, on the same coloured panel in place of `art`.
- `LineChart`: one measure over time, as points joined by a line on a true scale. Each point is a button that says its sentence. It is drawn from plain views, so it needs no SVG library.
- `DayTable`: several figures a day in aligned columns, each row read aloud as one sentence.
- `MonthGrid`: a month of days to choose from, with a dot on the marked ones, to go with `WeekStrip`. A `disabled` day cannot be chosen.
- `DayPicker`: a round toggle for each day of the week, at least one of them always on.
- `AreaPicker` and `ShapePicker`: a colour and a picture for something the person makes, such as a kind of task.
- `Needed asked`: goes round the part of a form that `FormError` may ask for. Out of sight, it closes the keyboard and is scrolled to.
- `StepButton repeats`: goes on stepping while it is held.
- `useTextScale(cap)`: the phone's text size as a multiple of the usual one, for a shape of your own that grows with the text inside it.
- `Header hideRight`: keeps the room of the button on the right without drawing it, such as Edit while editing, so nothing under the header moves.
- An area's colours take an optional `shape`: the large shape in a block's corner. It is worked out from the block when left out, as before.
- `mix` accepts a CSS `var(...)` colour on the web and leaves the mixing to the browser, so a web page can switch between light and dark with CSS variables, before React has started.

### Changed

- `Block`, `Card`, `Tile`, `MenuTile`, `PhotoTile`, `Button`, `IconButton`, `Chip`, `MoreButton`, the steppers and a `BlockCard`'s pill give way to 0.97 under a finger and spring back, as well as fading. A `Chip` showed nothing before. With Reduce Motion on they only fade.
- `Segmented`: the chosen fill slides to the new choice.
- `Disclosure`: its arrow turns as it opens, where one arrow used to replace the other. `TurningChevron open` is that arrow, for a row of your own.
- `ChoiceSheet` and `ActionSheet`: left without a choice, the panel slides back down, where it used to fade, and it can be dragged down to close. Nothing on it can be pressed as it goes. A choice still closes it at once.
- `ToastBar` and `ToastProvider`: a toast drops away when it leaves, where it used to vanish, and a new one rises as the old one drops. A swipe keeps up with the finger while the app is busy, and the toast leaves as fast as it was thrown.
- `ListGroup`: a removed row fades and the rows under it slide up, where they used to jump, and slide back for an Undo.
- `Meter`: its bar slides to a new length without the page being laid out again on every frame. It looks the same.
- `BlockGrid` and `EditBar`: the resize handle and a card carried out of the bar follow the finger without the page being drawn again at every step.
- `TextField` and `SearchField` take a 2-point ink edge while they are typed in. They looked the same as a field nobody had touched, and on the web `SearchField` drew a square outline inside its pill. Their size does not change.
- `SwitchRow`: an off switch has a solid knob in `outline`. In dark mode the off knob was darker than its track and hard to see.
- Buttons that stand on a block, a stepper's track or a `Notice` are raised from it. In dark mode they were darker than what they sat on and looked like holes, and a `Notice`'s "Try again" and close buttons had no visible shape in either mode.
- `Block`: the large corner shape reaches the edge of the block. A clear 2-point border left a pale rim round it. The block's size does not change.
- `Section`: on a page its title is in the display face at 18 points. At 15 points it was smaller than the rows under it. One line keeps its height; a title that wraps is 3 points taller a line and about a quarter wider. On a sheet with an `area` it is as it was.
- `Tile`: a chosen tile's tick is an ink badge on its corner. Inside the tile it ran into the title of a narrow one. The badge reaches 6 points past the tile, so leave that much room where a row of tiles is cut off at its edge.
- Charts take the rounder corners of the rest: `BarChart`'s bars (up to ten of them), `RangeBar`'s spans, which now sit inside their track, and the ends of `SplitBar`. The average line shows across dark bars, and the first date under many bars no longer hangs outside the card's margin. No size changes.
- Lists are tidier: a `ListGroup`'s lines are set in by 16 points, the arrows of `GroupRow`, `MenuTile`, `Disclosure`, `IconLine` and `BackButton` line up with the margin. Heights do not change; the words beside an arrow gain up to 8 points of width.
- `MoreButton`: its dashes are the `outline` colour, 3:1 against the page in both modes, as the edge of any other control. They were hard to see in dark mode.
- `TimelineItem`: the time, the node and the title are level on the first line at every text size. At large sizes the node sat above its line. No size changes.
- `Stepper` and `StepperRow`: a held button goes on stepping until it is let go. A tap is still one step.
- A `Button`'s label that wraps is centred, and the unit beside a `Stepper`'s or `FigureCard`'s figure has its own letter spacing, about 1 point a letter wider ("ml" by 2, "this week" by 9).

### Fixed

- On Android in dark mode, pulling a page down to refresh showed a pale arrow on a white disc.
- `AutoSaveField` lost what was typed when the app was left with the cursor in it and then closed by the phone. It saves as the app is left.
- Swiping a `GroupRow` away could also open it, when an iPhone reported the end of the swipe as a tap.
- On Android a `Button` that had been at work went on being read out as "busy".
- A `Button` at work keeps a tap to itself. The second tap of a double tap used to go through it to the row or card it was on, and open that.
- `Screen`: the field being typed in stays in sight with its label. On a short screen, making room for the button under it pushed the field up behind the header, and a message above the button could cover it. An iPhone `sheet` too tall to clear the keyboard keeps it in sight too.
- `DayPicker`: in larger text the days stand in rows of four and three. The seventh was left alone on a second row.
- `ToastBar`: a message with no badge and no button is centred in its bar. It sat near the top edge.
- `ChoiceSheet`, `ActionSheet`, `useConfirm` and `useGivesWay` on Android: opened while the keyboard is up, they wait a moment for it to close. The sheet beneath was left raised, with the page showing under it. On an iPhone they wait 50 ms, so closing one no longer brings the keyboard back up.
- `ChoiceSheet`, `ActionSheet` and `useConfirm`: one left open while another page opens over its own (with `PageInFront`) closes unanswered. On iPhone, a link opened then could leave the page beneath taking no taps.
- `useConfirm`: a question an iPhone never showed, such as one asked under the phone's own Share sheet, comes up when it is asked again. It was taken for one already showing.
- `ChoiceSheet` and `ActionSheet` on Android: the panel rises straight to its place. It could stop too high and then drop.
- `ChoiceSheet` and `ActionSheet`: the space under Cancel is the phone's own. Over a page with a tab bar on iPhone, it left an empty band as tall as the bar.
- `ChoiceSheet`, `ActionSheet` and `useConfirm`: the page is dimmed behind the panel's round corners too. It showed light there.
- `ChoiceSheet` with an `area`: its words no longer run over a shape in the corner. The block has none.
- `useConfirm`: a question whose page is removed, or that another replaces, answers `false`. It never answered.
- Switching Reduce Motion on or off now takes effect at once. It was read only when the app started, so a phone that was asked to stop moving things carried on until the app was closed.
- `Segmented` and `WeekStrip`: a segment or day fades while it is pressed. It showed nothing until the finger lifted.
- `ListGroup`: an open `Disclosure`, or a row half swiped, stays with its own row when one above it is removed. It used to pass to the next row.
- `BlockGrid`: a drag that ends where it began, with other cards moved on the way, is saved as the cards are drawn. The page and the saved order used to differ until the next drag.
- `EditBar`: the cards to add stop at three and a half rows and scroll. With many, the bar covered the page. Where they scroll, a short hold lifts a pill.
- `EditBar`: a card being carried goes back in the bar when the phone takes the touch away, such as for a call. It was dropped on the page.
- `ToastBar` and `ToastProvider` on Android: a swipe down now takes the toast away. The first update of a swipe there has not moved yet, and it was read as sideways.
- `ToastProvider`: a toast now rests just above an open keyboard. It was drawn behind it, so its Undo could not be reached.
- `spokenActions` on Android: an action that has gone, such as Done on a row now done, is no longer offered.
- `EditBar`: a double tap on Done no longer presses what comes down in its place, such as a toast's Undo.
- `SheetHeader` and `BackButton`: a double tap closes one page. The second tap used to close the page beneath as well.
- `ToastProvider`: a double tap on Undo no longer presses what was under the toast, and a double tap on the button that raised a toast no longer presses its Undo. A test that presses a toast's button has to wait 0.4 seconds first.
- `Screen sheet` on Android: the main button can always be reached. A sheet taller than the screen could not be scrolled, and the keyboard covered its button. It is now never taller than the screen, scrolls whatever does not fit, and keeps the button in sight as a note grows. A sheet that already fitted looks the same.
- `AutoSaveField` shows a new `initial`, such as a name saved on another device, unless something else has been typed. Key it by whose value it is rather than by the value, which saved half-typed words.
- `EditBar` and `BlockGrid`: the gap for a carried card is as tall as the card its `preview` draws, so a tall card no longer moves those under it when it is dropped. `onHover` and `hover` take an optional `height`.
- `Text` never breaks a length of time between its parts, "14h" and "37m", at larger text. A `ListRow` whose value is one word gives it all the width it needs, and its label wraps.
- `BlockGrid`: a card added while editing comes into view, clear of the edit bar. It was often added behind the bar or off the page.
- `Highlight`: its outline stands clear of a button at the end of a row, which it used to touch.
- `BlockGrid`: starting to edit moves no card until the finger does. A tall card held by its lower half swapped with the one below, and a card held near the top or bottom of the page set it scrolling. A card is now carried by the point it was picked up at, not by its middle.
- `EditBar`: a double tap on a card to add adds that one alone. It used to add the next one too, which moves into its place.
- The note editor loads nothing from the web. A pasted picture was fetched from its website each time the note was opened, which told that site when. `NOTE_PAGE` is that page, for an editor of your own.
- `NoteEditorView`: a double tap on Done no longer presses Delete, which moves into its place.
- `BlockGrid`: after every drop the cards settle into the saved order. When packing gave back the order there was, or the save failed, they stayed where they were dropped, with gaps beside them.
- `BlockGrid`: at 1.6 times the text size every card takes a full row, as other side-by-side things do. Half a row was too narrow for a figure.
- `BlockCard`: its pill is offered as a screen-reader action on the card, since VoiceOver cannot reach a button inside a button. A double tap on the pill no longer presses the one that takes its place, such as Stop after Start.
- `BlockGrid`: holding a `BlockCard` with a still finger starts editing. It opened the card.
- `Button`, and the return key of `TextField` and `SearchField`, wait for the page to be drawn with the last letters typed and the last choice tapped. On a busy phone they arrive together with a tap on Save, and the save used what was there before them: "6.25" was saved as 6. A test has to wait for the press (`await fireEvent.press(...)`) before it looks at what the press did.
- `TextField multiline` on iPhone: its placeholder shows when the last such field had none. iPhone uses a closed box again, and the words had no height.
- `Header`: a title of one word shrinks to stay whole in larger text, where it broke in the middle beside its buttons. At 1.6 times the text size the buttons go under the title.
- `Segmented`: a label shrinks to stay on one line inside its segment, clear of the ends. In larger text a two-word label wrapped and ran over the edge.
- `Icon` and `Chevron` on Android: they keep their size in larger text. From about 1.8 times the text size they were cut off.
- `ToastBar`: its buttons go under its words when there is no room beside them, in larger text. The words were squeezed to a letter a line.
- `BlockGrid`: two half cards always share a row. On some Android phones, rounding to whole pixels left them a hair too wide, and each took a row.
- `ChipGroup scroll`: the row brings the chosen chip into sight, with some of the next one. With many chips the chosen one could be off the edge.
- `ChipGroup scroll`: a chip takes the first tap while the keyboard is open. That tap only closed the keyboard.
- `ListRow`: a label of two lines leaves a quarter of the row for its value. It took the whole row, and a short value such as a count was not drawn.
- `Fact inline` on Android: the label is level with its figure at every text size. At 1.3 times the text size it sat about 5 points lower.
- A `ThemeProvider` inside another keeps the outer one's scheme. Before, it went back to the phone's own, so a themed part of a page stayed light in an app set to dark.
- On the web, a toast or a `SheetHeader` no longer crashes the page, and a toast goes away by itself. React Native on the web lacks several screen reader calls, and says a screen reader is on for everyone.
- On the web, a switch, radio choice, segment, day, tile, chart bar and `Disclosure` tell a screen reader whether they are on, chosen or open.
- `Spinner` with Reduce Motion on no longer makes React redraw a page that came as static HTML.
- `WarningBanner` with `onPress` is 48 points to tap. It was about 42.
- `WarningBanner` is announced when it appears and when its words change: on Android through a polite live region, on iPhone through `announce`. Before, iPhone said nothing until someone moved to it.

## [0.4.0] - 2026-12-22

A note editor, and small pieces that were written out by hand on settings pages and sheets.

### Added

- `Hint`: the muted secondary line under a control or at the end of a section.
- `SettingRow`: a setting's name on the left and its control on the right, each half the width.
- `AutoSaveField`: a `TextField` that saves its trimmed words when the cursor leaves it and when it goes away with the keyboard open, and sends them again after a save that failed.
- `Screen loading`: the page or sheet is drawn in its own colours with nothing on it until its content is read. `children` is now optional, so `<Screen sheet area="water" loading />` needs none.

- `@jcatterall/charlie/notes`: a note editor with a title, checklists, bulleted lists and bold, in the theme's colours ([Notes](docs/components/notes.md)). `useSavedNote` saves as you type, sends a failed save again and shows an edit made on another device; `NoteEditorView` is the screen; `useNoteEditor` is the editor alone. It needs `@10play/tentap-editor` 1.1 and `react-native-webview` 14, two optional peers with native code, and only an app that imports this entry does.
- `NoteRow`: a note in a `ListGroup`, in the main import.
- `Icon` names `timer` and `history`.

### Fixed

- `TextField` and `SearchField` have an ink text cursor. In dark mode the phone's own was a dark blue that was hard to find.
- `TextField multiline` on iPhone: the first control beside the field ignored every tap, from the second time any such field was opened. React Native leaves an empty, live view where the keyboard's Done bar is written; it is now held in a box with no size.

## [0.3.0] - 2026-12-11

The controls of the first app built on charlie become its base look and behaviour (11 Dec 2026). A second app's 0.3.0 work (new components, photos, rich text, the card grid, widgets and a written design language) is merged on top; where both changed how a component looks or behaves, the first app's version is kept.

### Added

- Neutrals `placeholder` (an empty optional field's name, 4.5:1 on a card), `outline` (the edge of a control not chosen, 3:1 on a card and the page), and `bar` / `onBar` (a bar floating over the page), with the text tone `onBar`. `checkThemeContrast` checks all three.
- Swatches `sage`, `honey`, `berry` and `teal`.
- `Button icon`: a symbol before the label, never read aloud.
- `Icon` names `alert` and `timeline`. `play`, `pause` and `stop` are drawn solid from plain shapes, the same on both phones.
- `useChosen()`, the one chosen look of a chip or segment, for a control of your own.
- `Chip accessibilityLabel`, for a chip whose word is ambiguous alone.
- `useStacked()`, `useOneLine()` and `STACK_SCALE`: at 1.6 times the text size, `Segmented` stacks its segments and a card's line wraps rather than shrinking.
- `Stepper` and `StepperRow` take `less` and `more`, what one tap on each button does, and announce the new figure after each press.
- `StepButton amount`, drawn after the sign in a pill of one width.
- `TextField`: `next` and `ref` (from `useFieldRef()`) hand the keyboard on; `autoFocus`; `returnKeyType`, which wins over the word `onSubmit` or `next` would give; `keyboardType` also takes `'email-address'` and `'phone-pad'`; `kind="otherName"` for someone else's name, never filled in or autocorrected.
- `announce(text)` and `useSayChange(text)`, which say an outcome through VoiceOver or TalkBack.
- `switchLook(color, value)`, the colours of `SwitchRow`'s drawn switch.
- `DockSpace`, told a page's docked bar height while it shows, so the app can draw a toast above the bar.
- `UnderSheet` and `UnderSheetHidden`: while a sheet is open, every `Screen` under it (and the tab bar on Android) is hidden from screen readers.
- `useSpokenTitle()`, a ref for a sheet's title that moves a screen reader to it once the sheet has opened. `SheetHeader` and `ChoiceSheet` use it.
- `SheetHeader` without a `title` shows only its close button.
- `shape="dot"`: a plain dot for a thing with no picture of its own, such as an activity with no icon. A `Block` with it leaves its corner empty.
- `Block actions` and `spokenActions(actions)`: jobs a screen reader offers on a block, for a button inside it or its long press. Type `SpokenAction`.
- `ChoiceList`: an option's third item is a muted line under its label, and `mark="tick"` draws no circles and a tick at the end of the chosen row, for rows whose second line is a status.
- `EmptyState art="play"` (things people make for themselves), and `shapes`, the three pictures the `day`, `move` and `play` drawings show.
- `ToastBar onDismiss`: the bar can be swiped away, down or to either side, and offers Dismiss to a screen reader and VoiceOver's two-finger scrub. A swipe never presses a button. With Reduce Motion on it leaves and returns with no animation.
- `ToastProvider held`, which stops a toast's time while something covers it. `useLife(id, lifeMs, held, onEnd)` and `useScreenReader()`, the clock and the screen-reader check the provider uses.
- A card grid people arrange themselves, lifted from an app's home screen so every app can share it ([Card grid](docs/components/grid.md)). `BlockGrid` (was `HomeGrid`): cards dragged to a new place, removed and switched between half and full width, with a long press to start. `BlockCard` (was `HomeCard`): a block at the grid's one height, `CARD_H`. `EditBar`: the cards that can be added, and Done. `GestureRoot`. They need `react-native-sortables` 1.10 (see Before upgrading).
- `@jcatterall/charlie/grid`: the grid's rules as plain functions, with nothing from React Native, so a web app or a data layer can share them: `parseCards`, `packCards`, `moveCard`, `orderCards`, `resizeCard`, `removeCard`, `addCard`, `hiddenCards`, `resizeTarget`, `dropIndex` and `rowPartners`.
- `MiniBars`: a week of small bars for a full-width card, such as a week's rain, read aloud as one sentence. A day with nothing is a flat line.
- `@jcatterall/charlie/widgets`: what a home-screen widget needs as plain values, with nothing from React Native at run time. `widgetPalette(theme)` gives the theme's colours as hex, each area with its block, mark and corner-shape colours as `Block` draws them; `SHAPE_PATHS` and `shapeSvg` give the shapes as SVG for Android, the same outlines as the PNGs; `widgetFonts` names the font files. A new guide, [Home-screen widgets](docs/widgets.md), says how a widget matches the app at each size, what never goes in one, and the platform traps found in two apps.
- `RichText`: a line given as runs, some italic, for botanical names (`[{ text: 'Rosa', italic: true }, { text: " 'Compassion'" }]`). `Text` takes runs as children, and `GroupRow` `title` and `subtitle`, `ListRow` `label`, `PhotoTile` `title` and `subtitle` and `Header` `subtitle` take them in place of a string; strings work as before, and screen readers hear the plain words (`plainText`). Italic runs use the new `fonts.italic` face: Figtree Italic, whose four files are added to `fontFiles`; a theme without one gets a slanted upright file.
- `FigureCard`: one figure with the figure it is compared with beside it, in muted text with an optional arrow, never coloured as good or bad. `comparison` must be given; `null` says there is nothing to compare with. A block with `area`, a plain card without.
- `Meter`: progress against a goal the person set, as a bar in one colour whatever the figure, with the figures in words.
- `SplitBar`: a whole divided into parts, with a row for each part showing its area's shape, name and figure.
- `BarChart`: a bar for each day, week or step, drawn with plain views. Each bar is a button with a spoken sentence, a tapped bar is named above the bars, and `average` draws a dashed line. `ChartLegend` names series by shape as well as colour.
- `RangeBar`: spans along one stretch of time or distance, with ticks, a "now" marker and one spoken sentence in place of the picture. An expected span is a dashed outline.
- `Timeline`, `TimelineItem` and `TimelineNow`: events in order down a rail. The node's shape says done, upcoming or overdue, so colour only says which area.
- `Avatar` and `AvatarStack`: a person as initials on a round patch, read aloud as their name.
- `WeekStrip`: a week of days to choose from.
- `SearchField`: a box that filters a list as you type, with a clear button. `autoFocus` raises the keyboard as it appears, for a screen whose whole point is to search.
- `Notice`: a message that stays in a page until it is dealt with, in four tones told apart by symbol and spoken word.
- `Disclosure`: a row that opens more detail in place, announced as expanded or collapsed.
- `ActionSheet`: the things that can be done to one item, from a "More" button.
- `MoreButton`: a dashed, full-width row that invites more, such as "Add plant" under a list. A plus on a small badge, or three dots (`icon="more"`) for a row that opens a list.
- `MenuTile`: a place to go, as a large row on its own surface with a symbol on a round badge, a title, one line on what is there and an arrow. `area` colours the badge.
- `PhotoTile` and `PhotoGrid`: a photo with its caption under it, sized before it loads, and a grid of them two to a row. `title` is optional, for a photo whose caption is only a credit. With `area`, the placeholder behind the photo is that area's block with its shape in the corner. They use React Native's own `Image` rather than `expo-image`, so they need no native module.
- `GroupRow` takes `image`: a 44-point photo in place of the badge. `null` keeps the photo's space as a placeholder, so rows stay in line.
- `Button` takes `loading`: a spinner in the button's text colour stands where the words were, the button keeps its size, takes no taps and is announced as busy.
- `Spinner` takes `tint`, and with Reduce Motion on is three still dots of the same size.
- `Tile` takes `image`: a square photo across the tile's top with the title under it. A chosen tile keeps its ink outline and its tick. `null` keeps the photo's space as a placeholder.
- `GroupRow` takes `chevron`, to hide the arrow on a row whose tap adds something rather than opening a page, and `trailing`, a small control such as a button at the row's end in place of `value`, reached separately from the row.
- The `warning` icon.
- A written design language: a new [Design language](docs/design-language.md) page, and guides for [layout and density](docs/layout.md), [colour roles](docs/colour.md), [giving feedback](docs/giving-feedback.md), [data display](docs/data-display.md), [forms](docs/forms.md) and [empty states](docs/empty-states.md). Principles, wording, motion and accessibility gain do and don't examples in code.
- [Screen patterns](docs/screen-patterns.md): a list with add, a form sheet, a details page and a dashboard of figures, each as a whole screen file.
- Docs pages for figures and charts, the timeline, people and days, and the card grid. Every component section has a props table checked against the code, every export is named in the docs, and the docs app has a live example for each new or changed component.
- [Theming](docs/theming.md) gains a reference of every theme export and type. [Migrating](docs/migrating.md) gains "Upgrading from 0.2.1 to 0.3.0": the props that changed, the set-up steps, the names that may clash, and a worked example for an app that keeps its own `Timeline`.
- [Design language](docs/design-language.md) gains "The essence": twelve numbered rules for what goes on a screen and how little, each with its reason, an example and a check a reviewer can make from a screenshot. And "What to cut, and what to keep": four questions that tell a feature from clutter, from the four cuts one app's owner put back.
- [Migrating an existing app](docs/migrating.md) opens with "Swapping components is not the redesign": start from the essence, rebuild one screen as the pattern and check it on both platforms, brief each screen, judge the cuts with the owner, and keep the app's own kit only for gaps. It also says how a light-only app sets its theme, and gains "Taking a new release" with what an app on 0.2 should adopt from 0.3.0.
- [Screen patterns](docs/screen-patterns.md) gains five smaller patterns: a details page with a photo, a reorder mode with Up and Down in words, a start page before a step-through, a free-limit sheet, and a sheet opened from an action sheet.
- [Linting and testing](docs/linting-and-testing.md) gains "Checking on devices": both platforms after every shared change, screenshots of the viewport rather than the full page, and how to copy an unpublished charlie into an app in one step.
- [AI agents](docs/ai-agents.md) says how several agents build one app: a checked pattern screen, one brief, one lead on the devices.
- [Roadmap](docs/roadmap.md) adds the parts an app had to keep of its own: a photo viewer, a state-driven sheet that avoids the keyboard, a light-only option for `createTheme`, a photo with no caption, and a group label that is part italic.
- The Claude skill opens with the essence, so an agent decides what a screen holds before choosing components, names every 0.3.0 component, and carries the design language's rules.

### Changed

- **`Stepper` needs a `label`.** Its buttons read "Water, less" and "Water, more" (or `less` and `more`), and its figure "Water 250 ml". Add a few words naming what it sets to every `Stepper`.
- `StepperRow`'s buttons read "Left, less" rather than "Less left".
- The dark `primary` is a dimmer cream, `#CFC8BA`, so a wide main button does not glare at night.
- `SwitchRow` is a filled row on its own (no longer inside a `ListGroup`) and draws its own switch, the same on both phones: off is a pale track with an `outline` edge, on is `primary`. Take a `SwitchRow` out of any `ListGroup` it sits in.
- `Segmented`: the chosen segment takes the chosen look, so on a sheet with an area it fills with the area's colour and an ink outline. Each segment is tapped across the track's full 48 points.
- A `Chip` or `TextField` that is not chosen has an `outline` edge, and a field's placeholder is the `placeholder` colour; both were too faint before.
- `TextField`: the return key says "done", "go" or "next"; a field with a unit is one screen-reader stop named with its unit ("Weight, kg"), and the whole box opens the keyboard; a note gets a Done bar on iPhone.
- `FormError` has an alert icon and is announced on iPhone too.
- A scrolling `ChipGroup` is as tall as a chip's tap area, so its edge cuts no touch off.
- `Chevron` uses Material's `keyboard_arrow_up` and `keyboard_arrow_down` on Android and the web.
- `Screen` handles the keyboard itself on both phones: the page is padded by what the keyboard covers, so a pinned footer rides above it and a focused field is scrolled into view with room for the button under it. Dragging the page, or a tap on the empty part of a pinned header or footer, closes the keyboard. The page's scroll view no longer sets `automaticallyAdjustKeyboardInsets`.
- `Screen` lifts a pinned `footer` above `BottomOverlay`, and on a pushed page clears the home indicator under it; a page with no tab bar scrolls clear of the overlay and the home indicator.
- `ChoiceSheet` closes the keyboard as it opens and cancels on VoiceOver's two-finger scrub. Its dimmed backdrop is no longer a screen-reader stop named "Cancel"; a tap on it still cancels. `ActionSheet` shares the same panel.
- `Header`'s title grows to twice its size at most. `Section`'s heading is ink rather than muted, a step stronger than a field label.
- `WarningBanner` without `onPress` is a plain alert, not a disabled button.
- `ListRow` and `GroupRow` with no `onPress` are one plain stop read as a sentence ("Longest gap, 3h, Tue, 00:53"), not a disabled button. A `GroupRow` that opens something is named by its title, detail and value unless given a `label`.
- A `GroupRow` with `onRemove` and no `onPress` shows a red "Remove" button at its end, so the swipe is never the only way.
- At the largest text sizes `ListRow` puts its value under its label.
- `ToastBar` given `onDismiss` needs a `GestureHandlerRootView` above it, at the app's root; `ToastProvider` does not add one (see Before upgrading).
- The toast is the `bar` colour with `onBar` text and a faint edge, rather than `primary`. It is announced when it appears ("Entry saved. Undo available"), queued after what the screen reader is saying, rather than as a live region, and its message offers each button as an action.
- `ToastProvider`: a toast stays as long as the phone's own setting asks when that is longer (Android's "Time to take action"). With a screen reader on, a toast with a button stays until it is used, dismissed or replaced, rather than three times as long, and shows no countdown.
- `ChoiceList`: the empty ring is the `outline` colour, and a row has no `accessibilityLabel` of its own, so a screen reader reads its detail line too.
- `Tile` is read with its second line ("Morning, 06:00"), and a choice not chosen has an `outline` edge.
- `IconLine` that goes nowhere is one plain stop rather than a disabled button, which a screen reader called "dimmed".
- `Fact inline` starts at the left and wraps at the largest text sizes, rather than shrinking out of sight.
- `checkThemeContrast` also checks each area's mark colour against the page, cards and quiet fills (3:1), because charts, range bars and timelines draw it there. Every built-in swatch passes. A theme with its own mark colours may see new failures in its contrast test: darken the mark in light mode, or lighten it in dark mode, until it passes.

### Before upgrading

- **Mock the worklets library in jest.** The card grid and the toast's swipe load `react-native-gesture-handler` with the package, so any test that imports charlie needs `jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));` in its setup file. Without it the test fails on import.
- **Install `react-native-sortables` 1.10 or later.** It is listed as an optional peer dependency, but the package's main entry exports `BlockGrid`, which imports it, so an app without it fails to bundle or to run its tests.
- **Keep a `GestureHandlerRootView` at the root** (the getting-started guide sets one up). The toast's swipe and the card grid need it.
- **Give every `Stepper` a `label`**, and take any `SwitchRow` out of the `ListGroup` it sits in (see Changed).
- **An area named `placeholder`, `outline`, `bar` or `onBar` is refused** by `createTheme`, because those are now colour tokens. Rename it.
- **Check your own names against charlie's new exports**, and re-export charlie by name, never with `export *` ([Migrating](docs/migrating.md) has the full list and a worked example). An app that imports charlie with `export *` or names a component of its own the same may clash with `Timeline`, `TimelineItem`, `TimelineNow`, `FigureCard`, `SplitBar`, `MenuTile`, `MoreButton`, `ChartLegend`, `EditBar`, `GestureRoot`, `CARD_H`, `Avatar`, `Notice`, `Meter`, `BarChart`, `Bar`, `Person`, `Direction`, `initials`, or the grid functions (`addCard`, `moveCard`, `removeCard`, `resizeCard`, `dropIndex` and others). For example, an app may already have its own `Timeline`, `TimelineItem`, `TimelineNow`, `FigureCard`, `SplitBar`, `MenuTile`, `MoreButton`, `ChartLegend` and grid parts.
- **Run your theme's contrast test.** `checkThemeContrast` now also checks each area's mark colour on the page, cards and fills (3:1), so a theme with its own mark colours may fail until a mark is darkened (light) or lightened (dark).

## [0.2.1] - 2026-12-08

### Fixed

- A `Block` with no `onPress` or `onLongPress` keeps its `label` and `hint`. Since 0.2.0 it dropped them, so a screen reader read only the text on screen, missing any figures a narrow block leaves out. It is read as one item by its label again, and is still not marked disabled.

## [0.2.0] - 2026-12-08

### Added

- `createTheme({ type, radius, elevation })`: a theme can change any step of the type scale, any corner radius and the shadows, for an app whose look is not Soft Blocks. Each one left out keeps the Soft Blocks value, so existing themes look exactly as before.
- The theme carries the resolved `type`, `radius` and `elevation`, and every component reads its corners and shadows from it.
- `textStyle(variant, weight, fonts, type)` takes the theme's scale as a fourth argument; left out, it is the Soft Blocks scale.
- A typeface can be `'system'`, the phone's own face, whose weights are set with `fontWeight` because it has no files to name.
- `elevation` steps `none`, `card` and `float`. Soft Blocks cards stay flat; `float` is the toast's existing shadow.
- `Card` takes `padded`, `tone` (`surface` or `fill`), `outlined` and `elevation`, and passes other view props and a `ref` to its view.
- Types `TypeSpec`, `TypeScale`, `TypeOverrides`, `Radii`, `Elevation`, `ElevationName` and `Face`, and the values `defaultType` and `elevation`.

### Fixed

- The source type-checks in an app that turns on `noUncheckedIndexedAccess`. Metro and TypeScript read charlie's `src` directly, so an app's stricter settings applied to it, and `skipLibCheck` does not cover `.ts` files. charlie now checks itself with that setting on.
- A `Block` with no `onPress` or `onLongPress` is a plain view, not a disabled pressable. A screen reader called it "dimmed", and on the web it blocked clicks and keyboard focus on the buttons and links inside it.
- `Chip` sets `aria-pressed` on the web, where browsers ignore the `aria-selected` it set before on a button.
- `SwitchRow` passes `activeThumbColor` on the web, where react-native-web otherwise paints its own teal thumb while the switch is on.

## [0.1.0] - 2026-12-07

### Added

- Theming: `createTheme` with an app's own areas and optional brand (neutrals, accent, typefaces), `ThemeProvider` with a forced or system scheme, `Register` for typed area names, `useColors`, `useArea`, `useTheme`, `useScheme`.
- 17 ready-made, contrast-checked swatches, and `checkThemeContrast` for any theme in light and dark.
- Eight built-in shapes: pebble, capsule, drop, moon, scallop, arch, squircle, leaf.
- `createTheme({ shapes })`: an app's own PNG shapes, named once and then used by name in areas and `shape` props, typed through `Register`. A theme's shape with a built-in name replaces the built-in one.
- Components: `Text`, `Stack`, `Row`, `Grow`, `Card`, `Button`, `IconButton`, `Icon`, `Chevron`, `Divider`, `Chip`, `ChipGroup`, `Segmented`, `Stepper`, `StepperRow`, `StepButton`, `TextField`, `FormError`, `SwitchRow`, `Tag`, `Spinner`, `Skeleton`, `ListGroup`, `GroupRow`, `ListRow`, `Mark`, `MarkBadge`, `Block`, `BlockTitle`, `Screen`, `Header`, `SheetHeader`, `Section`, `BackButton`, `Pager`, `WarningBanner`, `ChoiceSheet`, `useConfirm`, `IconLine`, `StepList`, `Fact`, `FactRow`, `Tile`, `ChoiceList`, `EmptyState`, `ToastBar`, `ToastProvider`, `useToast`.
- `EmptyState` and `StepList` take a required `area`, so the colour is always the screen's choice.
- An unknown icon name draws nothing and an unknown shape draws a pebble, each with a warning in development, rather than crashing the screen.
- `@jcatterall/charlie/eslint`: the screens lint config. It flags `style` only when given as an expression, so a word such as `<StatusBar style="auto">` passes.
- `@jcatterall/charlie/fonts`: the default typeface files.
- `npx charlie marks`: draws shape masks from SVG paths, with nothing to install.
- `npx charlie skill`: installs the Claude design skill, matched to the installed version.
- Docs for every component, theming, tokens, areas and shapes, accessibility, motion, wording, AI agents and migrating.
