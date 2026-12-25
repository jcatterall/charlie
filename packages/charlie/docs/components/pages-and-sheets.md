# Pages and sheets

These components frame every page, sheet and form: the screen itself, its title, its groups, and the sheets that ask a question or offer actions.

## Screen

Start every page, sheet and form with `Screen`. It sets the page colour, safe areas, scrolling and the keyboard. These differ between iPhone and Android, so a screen should never work around them itself.

| To make | Use |
|---|---|
| A tab's page | `tabs`, which adds room so the last item clears the tab bar |
| A bottom sheet that fits its content | `sheet` |
| A full-screen form | `modal`, with `header` pinned at the top and `footer` (the main button) pinned at the bottom |
| A pushed page with its main button pinned | `footer` |
| Pull to refresh | `onRefresh={() => reload()}` |
| An app-wide state above the content | `banner={<WarningBanner … />}` |
| Something floating within a thumb's reach | `dock` |
| A form about one area | `area="water"` |

Use `sheet` for a short form of two or three fields, such as logging one watering. Use `modal` for a longer form that needs its main button pinned, such as adding a plant with a name, a photo and a schedule.

```tsx
<Screen modal area="water"
  header={<SheetHeader title="Watering" onClose={close} />}
  footer={<><FormError message={error} /><Button label="Save watering" onPress={save} /></>}>
  <Section title="Amount"><Stepper value="250" unit="ml" label="Water" onMinus={less} onPlus={more} /></Section>
</Screen>
```

With `area`, the `SheetHeader` becomes a block of that area's colour, and chosen chips and steppers use it too. So a light-mode sheet is never only black and white.

A modal's safe area always includes the top edge. Without it, a modal opened first from a link would show at full height with its title under the clock.

### The keyboard

`Screen` handles the keyboard the same way on both phones, so a form never needs its own keyboard code.

- **While the keyboard is open**, the page is padded by however much of it the keyboard covers. A pinned `footer` moves up above the keyboard. The field being typed in and its label are kept in sight, with room for the button under it where the page is tall enough. That holds when a message makes the page shorter, and when another field takes the keyboard.
- **To close the keyboard**, drag the page, or tap an empty part of a pinned header or footer.
- **A `sheet` too tall to clear the keyboard** scrolls to its end on iPhone, so its main button shows above the keyboard, or as near as leaves the field and its label in sight. On Android, the part behind the keyboard is given up, the rest scrolls, and the main button stays in sight as a note grows. Someone who scrolls up is left there.
- **A `sheet` is never taller than the screen**: whatever does not fit scrolls.
- **An Android `sheet`** grows when the keyboard grows after the sheet has risen, as when a number pad turns into letters.
- **With Reduce Motion on**, the page makes room and scrolls to the field at once, with no animation.

### What floats over the page

Set these three contexts once, around all pages, in the app's root layout. `PageInFront`, below, goes round each page.

| Context | Value | What `Screen` does with it |
|---|---|---|
| `BottomOverlay` | The height of anything floating over every page, such as a bar for a running timer | Scrolls a page's last item clear of it (and of the home indicator, when there is no tab bar). Lifts a pinned footer above it. Places a `dock` above it. |
| `DockSpace` | A function given the docked bar's height while it shows, and 0 when it goes | Lets the app draw a toast above the docked bar, so the toast never covers the bar's Done button. |
| `UnderSheet` | `true` while a bottom sheet is open | Hides every `Screen` under the sheet from screen readers, so TalkBack and Voice Access cannot reach a card the sheet covers. Wrap the tab bar in `UnderSheetHidden` to hide it too on Android. On iPhone this does nothing, because iPhone sheets are already modal. |

```tsx
<BottomOverlay.Provider value={timerBarHeight}>
  <DockSpace.Provider value={setDockHeight}>
    <UnderSheet.Provider value={sheetOpen}>
      <Stack />
    </UnderSheet.Provider>
  </DockSpace.Provider>
</BottomOverlay.Provider>
```

### Which page is in front

Put `PageInFront` round every page, with the router's own answer. A `ChoiceSheet`, `ActionSheet` or `useConfirm` question then goes, unanswered, as soon as another page opens over its own, such as from a notification. Without it, on iPhone, the page beneath can be left taking no taps. One inside another counts as in front only while both are, so give it to a tab bar's pages as well as the stack's.

```tsx
const inFront = ({ children }) => <PageInFront value={useIsFocused()}>{children}</PageInFront>;

<Stack screenLayout={inFront} />
```

For a `Modal` of the app's own, `useGivesWay(open, close)` gives the same answer. It is `true` once the window must come down, and it calls `close`.

```tsx
const away = useGivesWay(open, close);

<PanelHost>
  <Modal visible={open && !away} onRequestClose={close}>…</Modal>
</PanelHost>
```

`PanelHost` has no size. React Native keeps a clear view as big as the screen for every `Modal`, and when an iPhone will not show the window, that view would take every tap on the page.

An iPhone shows one window at a time and drops a second without a word. So anything the app shows by itself, such as a celebration, should wait while `usePanelOpen()` is true.

Put `SlideUp` round a panel at the foot of such a `Modal`, and it comes up as a `ChoiceSheet` does, or is simply there with Reduce Motion on. Reanimated's `SlideInDown` can stop too high on Android and then drop.

### Double taps between pages

Many people tap twice. The first tap closes a sheet, and the second lands on what was under it. Put `DoubleTapShield` round the whole app, inside the providers above, and the second tap does nothing. It guards every sheet and form as it opens and closes, and every `ChoiceSheet`, `ActionSheet` and `useConfirm` question.

```tsx
<DoubleTapShield page={usePathname()} guarded={(page) => SHEETS.includes(page)}>{children}</DoubleTapShield>
```

| Prop | Type | What it does |
|---|---|---|
| `page` | `string` | The page in front, from the router. |
| `guarded` | `(page: string) => boolean` | Which pages are sheets and forms. |

- For 0.3 seconds after a change it takes every tap. Until 0.6 seconds after the first tap it takes only those within 64 points of it.
- After a form or question closes, it also takes a second press of Android's Back.
- It takes touches only, so a keyboard or switch still works. It is off with a screen reader, where a double tap is one action.

For a `Modal` of the app's own, call `useHoldAround(open)`. For anything else that opens or closes over a page, `useHoldTouches()` returns a function to call as it does.

### Helpers

Four helpers go with the contexts:

- **`aboveTabBar(bottomInset)`** returns how far above the bottom of an iPhone screen a docked bar sits, so it rests just above the floating tab bar. Inside a tab, the bottom inset already reaches the tab bar. If the inset is only the home indicator's (40 points or less), the tab bar's 64 points are added. `Screen` uses it for `dock`. On Android the tab bar is not drawn over the page, so a dock there sits at the bottom.
- **`ScrollRefContext`** holds the page's scroll view, for a child that needs to scroll it, such as a card dragged near the edge. It is `null` outside a scrolling `Screen`, and on a `sheet`.
- **`ClearOfToast`** wraps the buttons in a page's pinned `footer`. It reports their height to `DockSpace`, so a toast rests above them too.
- **`PageTop`** takes the page it sits on to its top, with no slide, each time its `opened` changes. Use it where one page swaps its content for something else: `<PageTop opened={bed.id} />`.

### A choice that changes a sheet's height

When a choice adds something to a sheet, the phone slides the sheet to its new height, and what is below is carried away and back under the finger. An iPhone also draws the sliding sheet in one place and takes its taps in another, so a quick tap lands on something else. Turn the slide off for that sheet, with `sheetResizeAnimationEnabled: false` in the route's options. What is new then opens upwards, and Save stays where it is.

`react-native-screens` 4.31 follows that option on Android only. On an iPhone it needs a small patch: in `RNSScreen.mm`, pass the option's value as `animate` where the sheet's detents are set.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | none | The page's content. |
| `scroll` | `boolean` | `true` | Puts the content in a scroll view. Turn it off for a page that fills a fixed height. |
| `tabs` | `boolean` | none | A page inside a tab bar. Adds room at the bottom so the last item clears the bar. |
| `modal` | `boolean` | none | A full-screen form, with `header` pinned at the top and `footer` pinned at the bottom. |
| `sheet` | `boolean` | none | A bottom sheet that fits its content. |
| `onRefresh` | `() => Promise<unknown>` | none | Adds pull to refresh. |
| `banner` | `ReactNode` | none | Stays fixed above the content, such as a `WarningBanner`. |
| `header` | `ReactNode` | none | Pinned at the top, outside the scrolling content, such as a `SheetHeader`. A tap on its empty part closes the keyboard. |
| `footer` | `ReactNode` | none | The main button, pinned at the bottom while the page scrolls above it, on a `modal` or a pushed page. Stays above the keyboard and `BottomOverlay`. |
| `dock` | `ReactNode` | none | Floats over the bottom of the page, above the tab bar and within reach of a thumb. The page scrolls its last item clear of it, and its height is passed to `DockSpace`. |
| `area` | `Area` | none | Makes it a form for that area: its `SheetHeader`, chosen chips and steppers use the area's colour. |
| `shape` | `Shape` | none | A different shape for the header's corner. |
| `loading` | `boolean` | none | The content is still being read. The page or sheet is drawn in its own colours with nothing on it, and its children appear once it is `false`. Nothing is drawn from a guess that then changes. |

A `sheet` draws only its children, in a scroll view that fits them. `banner`, `header`, `footer`, `dock`, `onRefresh` and `scroll` are for full pages.

While a page's data is still being read, pass `loading` rather than drawing a guess: `<Screen sheet area="water" loading />`.

**Do** start every page, sheet and form with `Screen`. **Don't** add safe-area padding or keyboard handling of your own.

## Header and SheetHeader

`Header` is a page's title, with a line under it and room on the right for buttons. `SheetHeader` is the title of every sheet and form, always with the same round close button. A page title of one word shrinks a little to stay whole beside the buttons, and at the largest text sizes the buttons go under it.

<!-- example: sheet-header -->

<!-- example: header-and-section -->

```tsx
<Header title="Garden" subtitle="12 plants" right={<IconButton icon="plus" label="Add plant" onPress={addPlant} />} />
<SheetHeader title="Edit plant" subtitle="Last watered 09:10" onClose={close} />
<SheetHeader onClose={close} /> {/* only the close button, for a sheet whose rows name themselves */}
```

- **`Header` text size**: it is already the largest text on the page, so it grows to at most twice its size.
- **Screen reader focus**: once a sheet has opened, a screen reader moves to its title, so the first words heard say what the sheet is.
- **A double tap** on the close button closes one page. The second tap, within 0.6 seconds, does nothing.
- **No title**: leave out `title` for a sheet whose rows name themselves. Only the close button shows.
- **With an area**: on a `Screen` with `area`, `SheetHeader` is a block of that colour, with the area's shape (or the screen's `shape`) in its corner.

For a sheet of your own, `useSpokenTitle(open)` returns a ref to put on its title `Text`. About 400 milliseconds after the sheet opens, once it has slid in, a screen reader moves to that title. Pass `open` as `false` while a sheet that stays mounted is hidden; it is `true` when left out.

<!-- example: sheet-header-close -->

### Props

**Header**

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The page's title, announced as a heading. It grows with the text size to at most twice its size. |
| `subtitle` | `RichText` | none | A muted line under the title: a string, or runs with italic for a botanical name. |
| `right` | `ReactNode` | none | One or two buttons on the right. |

**SheetHeader**

| Prop | Type | Default | Use |
|---|---|---|---|
| `onClose` | `() => void` | required | Called when the close button is tapped. |
| `title` | `string` | none | The sheet's or form's title, announced as a heading. A screen reader moves to it once the sheet has opened. Leave it out to show only the close button. |
| `subtitle` | `string` | none | A muted line under the title. |
| `closeLabel` | `string` | `'Close'` | What a screen reader says for the close button. |

**Do** close a form through one helper that knows where to go when nothing is behind it, as when the form opened from a link. Don't call `router.back()` directly.

## Section

A `Section` is a titled group, with an optional action on the right of the title, such as an "Add" button. On a page the heading is in the display face at 18 points, under a page title and over the cards. On a sheet with an `area` it names one field, so it is 15 points in the text face. It is always in ink, one step stronger than a field label in `muted` just under it, so the two never look alike.

```tsx
<Section title="Due today" action={<Button label="Add" kind="quiet" size="sm" onPress={addTask} />}>
  <ListGroup>
    <GroupRow title="Water the basil" subtitle="Kitchen window" area="water" onPress={() => openTask('basil')} />
  </ListGroup>
</Section>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The group's name, announced as a heading. |
| `children` | `ReactNode` | required | The group's content. |
| `action` | `ReactNode` | none | One action on the right of the title, such as an "Add" button. |

**Do** name the group in a few words: "Due today". **Don't** put more than one action beside the title.

## BackButton and Pager

`BackButton` is a text link back, for a pushed page without a native header. It shows an arrow and words in the accent colour. Name where it goes: a label of "Settings" is read as "Back to Settings". A double tap goes back one page.

For a button of your own that leaves its page, wrap its handler in `useOneTap`, so a double tap does not leave the page beneath as well: `const close = useOneTap(() => router.back())`. `DOUBLE_TAP_MS` (600) is how long the second tap is ignored.

`Pager` puts previous and next arrows around a label, such as a day. Leave out a handler to hide that arrow. A hidden arrow keeps its space, so the label stays centred.

<!-- example: back-and-pager -->

```tsx
<BackButton label="Settings" onPress={() => router.back()} />
<Pager label="Tue 3 Mar" onPrevious={showDayBefore} onNext={isToday ? undefined : showDayAfter}
  previousLabel="Day before" nextLabel="Day after" />
```

### Props

**BackButton**

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | Where the link goes, such as "Settings". |
| `onPress` | `() => void` | required | Called when the link is tapped. |

**Pager**

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The words between the arrows, such as a day. |
| `onPrevious` | `() => void` | none | Called when the previous arrow is tapped. Leave it out to hide that arrow. |
| `onNext` | `() => void` | none | Called when the next arrow is tapped. Leave it out to hide that arrow. |
| `previousLabel` | `string` | `'Previous'` | What a screen reader says for the previous arrow. |
| `nextLabel` | `string` | `'Next'` | What a screen reader says for the next arrow. |

**Do** name where a `BackButton` goes: "Settings". **Don't** write "Back" in its label, because a screen reader already says "Back to".

## ChoiceSheet and useConfirm

A `ChoiceSheet` asks a short question from the bottom of the screen. It has a full-width button for each answer and Cancel last. It looks the same on both phones and replaces the system dialog.

<!-- example: choice-sheet -->

```tsx
<ChoiceSheet visible={asking} onClose={() => setAsking(false)} title="Change which dates?" choices={[
  { label: 'Only Tue 3 Mar', onPress: changeOne },
  { label: 'This and later dates', onPress: changeLater },
]} />
```

- **Answers**: each is a `secondary` button on the quiet fill, or a filled red button with `danger`.
- **On opening**, it closes any open keyboard and moves a screen reader to its question. VoiceOver stays inside the panel.
- **To leave without answering**, tap the dimmed page above it or drag the panel down. It slides back down the way it came. The dimmed page is not a stop for a screen reader; Cancel, VoiceOver's two-finger scrub and Android's back do the same job.
- **When another page opens over its own** (see [Which page is in front](#which-page-is-in-front)), it goes, as if left without an answer. Leaving the app and coming back leaves it up: another app, a locked phone, a call or the notifications.
- **With Reduce Motion on**, it appears without sliding or fading.

`useConfirm` covers the most common case: a question with one red answer.

```tsx
const [ask, sheet] = useConfirm();

async function removePlant() {
  if (!(await ask({ title: 'Delete this plant?', message: 'Its watering history is deleted too. This cannot be undone.', confirm: 'Delete plant' }))) return;
  await deletePlant(id);
}

return <Screen>{/* … */}{sheet}</Screen>;
```

Use `useConfirm` before a permanent delete. Use `ChoiceSheet` when there are two or more real answers, such as which dates a change applies to.

### Props

**ChoiceSheet**

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The question. |
| `choices` | `Choice[]` | required | The answers. Each has a `label`, an `onPress`, and an optional `danger` for a filled red button. Each label must be different. |
| `visible` | `boolean` | required | Whether the sheet is shown. |
| `onClose` | `() => void` | required | Hides the sheet. Called first however it closes, before a choice acts. |
| `message` | `string` | none | What the choice does, in a sentence or two under the title. |
| `area` | `Area` | none | Puts the title and message on that area's block, with no shape in its corner. |
| `cancelLabel` | `string` | `'Cancel'` | The words on the last button. |
| `onCancel` | `() => void` | none | Called after `onClose` when the sheet is left without a choice. |

**useConfirm**

The hook takes nothing and returns `[ask, sheet]`. Render `sheet` once anywhere in the screen. `ask` takes one `Question` object with the fields below. It resolves `true` for the red answer, and `false` for Cancel, a tap above the sheet, a drag down or Android's back. It also resolves `false` when the question is taken away unanswered: its page is covered or removed, or another question is asked. It stays up while the app is away, such as for a call or a look at the notifications. The sheet keeps its words while it goes.

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The question. |
| `confirm` | `string` | required | The words on the red answer, such as "Delete plant". |
| `message` | `string` | none | What the action does, in a sentence or two under the title. |
| `area` | `Area` | none | Puts the title and message on that area's block. |
| `cancelLabel` | `string` | `'Cancel'` | The words on the last button. |

**Do** ask only before something Undo cannot reverse, or for a choice of scope ("Change which dates?"). **Don't** ask before everyday actions. Do them, then offer Undo on a toast.

## ActionSheet

An `ActionSheet` lists what can be done to one item. It slides up from a "More" button, with a symbol and two or three words for each action, and Cancel last. Each action closes the sheet, then runs.

<!-- example: action-sheet -->

```tsx
const [more, setMore] = useState(false);

<IconButton icon="more" label="More for Basil" onPress={() => setMore(true)} />
<ActionSheet visible={more} onClose={() => setMore(false)} title="Basil" actions={[
  { label: 'Edit plant', icon: 'edit', onPress: editPlant },
  { label: 'Share plant', icon: 'share', onPress: sharePlant },
  { label: 'Delete plant', icon: 'trash', danger: true, onPress: removePlant },
]} />
```

It uses the same panel as `ChoiceSheet`. So it also closes the keyboard as it opens and moves a screen reader to its `title`. It closes on a tap above it, a drag down, Cancel, VoiceOver's two-finger scrub or Android's back, and when another page opens over its own. A `danger` action's symbol and words are in the danger colour.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `actions` | `SheetAction[]` | required | Each action's `label`, `onPress`, optional `icon` (an `IconName`) and `danger`. Each label must be different. |
| `visible` | `boolean` | required | Whether the sheet is showing. |
| `onClose` | `() => void` | required | Hides the sheet. Called before an action runs, and for Cancel or a tap above the sheet. |
| `title` | `string` | none | What the actions apply to, such as the item's name. |
| `cancelLabel` | `string` | `'Cancel'` | The words on the last button. |

**Do** put the action people use most on the item itself, and the rest here. **Don't** hide a page's one main action in the sheet, or list more than about five. A `danger` action that Undo cannot reverse still asks first, with `useConfirm`.

## WarningBanner

A `WarningBanner` is a small pill under the status bar for a state that affects the whole app, such as being offline. Keep it to a few words on one line.

<!-- example: warning-banner -->

```tsx
<Screen banner={offline ? <WarningBanner message="Offline. Changes will sync." /> : null}>
<WarningBanner icon="alert" message="Backup is off" onPress={openBackup} hint="Opens backup settings" />
```

With `onPress`, it is a button that leads to where the state can be fixed. Without it, it is a notice read as an alert, never a disabled button. The pill sits on a strip of the page colour with a thin line under it, so content scrolls under the strip rather than touching the pill.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string` | required | The state, in a few words that fit on one line. |
| `icon` | `IconName` | `'offline'` | The symbol before the words. |
| `onPress` | `() => void` | none | Makes the pill a button that leads to where the state can be fixed. |
| `hint` | `string` | none | A spoken line that says where a tap leads. Used only with `onPress`. |

**Do** keep it to a few words on one line. **Don't** use it for something that has happened and passed: use a toast for that.
