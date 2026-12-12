# Pages and sheets

## Screen

Every page, sheet and form starts with `Screen`. It sets the page colour, safe areas, scrolling and keyboard behaviour, which differ between iPhone and Android, so a screen never works around them itself.

| Use | Props |
|---|---|
| A tab's page | `tabs` (extra room so the last item clears the tab bar) |
| A bottom sheet that fits its content | `sheet` |
| A full-screen form | `modal`, with `header` pinned at the top and `footer` (the main button) pinned at the bottom |
| A pushed page with its main button pinned | `footer` |
| Pull to refresh | `onRefresh={() => reload()}` |
| An app-wide note above the content | `banner={<WarningBanner … />}` |
| Something floating within a thumb's reach | `dock` |
| A form for one area | `area="water"` |

```tsx
<Screen modal area="water"
  header={<SheetHeader title="Watering" onClose={close} />}
  footer={<><FormError message={error} /><Button label="Save watering" onPress={save} /></>}>
  <Section title="Amount"><Stepper value="250" unit="ml" label="Water" onMinus={less} onPlus={more} /></Section>
</Screen>
```

With `area`, the `SheetHeader` becomes a block of that colour, and chosen chips and steppers take it too, so a light-mode sheet is never only black and white.

The modal's safe area always includes the top edge. A modal that opens first, from a link, shows full height and would otherwise put its title under the clock.

### The keyboard

`Screen` handles the keyboard the same way on both phones, so a form never needs its own keyboard code:

- While the keyboard is open, the page is padded by however much of it the keyboard covers. A pinned `footer` rides above the keyboard, and a focused field still out of sight is scrolled up with room for the button under it.
- Dragging the page closes the keyboard, and so does a tap on the empty part of a pinned header or footer.
- A `sheet` too tall to clear the keyboard is scrolled to its end on iPhone, so its main button shows above the keyboard. On Android it grows by however much the keyboard grows after the sheet rose with it, as when a number pad turns into letters.
- With Reduce Motion on, the page makes room and scrolls to the field at once, with no animation.

### What floats over the page

Set these once around all pages, in the app's root layout:

| Context | Value | What `Screen` does with it |
|---|---|---|
| `BottomOverlay` | The height of anything floating over every page, such as a bar for something running | A page scrolls its last item clear of it (and of the home indicator, without a tab bar); a pinned footer is lifted above it; a `dock` sits above it |
| `DockSpace` | A function told the docked bar's height while it shows, and 0 when it goes | Lets the app draw a toast above the docked bar, so the toast never covers its Done |
| `UnderSheet` | True while a bottom sheet is open | Every `Screen` under it is hidden from screen readers, so TalkBack and Voice Access cannot reach a card the sheet covers. Wrap the tab bar in `UnderSheetHidden` to hide it too on Android; on iPhone it does nothing, because iPhone's sheets are modal already |

```tsx
<BottomOverlay.Provider value={timerBarHeight}>
  <DockSpace.Provider value={setDockHeight}>
    <UnderSheet.Provider value={sheetOpen}>
      <Stack />
    </UnderSheet.Provider>
  </DockSpace.Provider>
</BottomOverlay.Provider>
```

Two helpers go with these:

- `aboveTabBar(bottomInset)` says how far above the foot of an iPhone's screen a docked bar sits to rest just above the floating tab bar. Inside a tab the bottom inset already reaches the tab bar; if it is only the home indicator's (40 points or less), the tab bar's 64 points are added. `Screen` uses it for `dock`; on Android the tab bar is not drawn over the page, so a dock there sits at the foot.
- `ScrollRefContext` holds the page's scroll view, for a child that needs to scroll it, such as a card dragged near the edge. It is `null` outside a scrolling `Screen`, and on a `sheet`.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | none | The page's content. |
| `scroll` | `boolean` | `true` | Puts the content in a scroll view. Turn it off for a page that fills a fixed height. |
| `tabs` | `boolean` | none | A page inside a tab bar: extra room at the bottom so the last item clears the bar. |
| `modal` | `boolean` | none | A full-screen form, with `header` pinned at the top and `footer` pinned at the bottom. |
| `sheet` | `boolean` | none | A bottom sheet that fits its content. |
| `onRefresh` | `() => Promise<unknown>` | none | Adds pull to refresh. |
| `banner` | `ReactNode` | none | Stays fixed above the content, such as a `WarningBanner`. |
| `header` | `ReactNode` | none | Pinned at the top, outside the scrolling content, such as a `SheetHeader`. A tap on its empty part closes the keyboard. |
| `footer` | `ReactNode` | none | The main button, pinned at the bottom while the page scrolls above it, on a `modal` or a pushed page. Rides above the keyboard and `BottomOverlay`. |
| `dock` | `ReactNode` | none | Floats over the bottom of the page, above the tab bar and within reach of a thumb. The page scrolls its last item clear of it, and its height is told to `DockSpace`. |
| `area` | `Area` | none | Makes it a form for that area: its `SheetHeader`, chosen chips and steppers take the area's colour. |
| `shape` | `Shape` | none | A picture for the header's corner in place of the area's shape. |
| `loading` | `boolean` | none | The content is still being read: the page or sheet is drawn in its own colours with nothing on it, and its children appear once it is `false`. Nothing is drawn from a guess that then jumps. |

A `sheet` draws only its children in a scroll view that fits them: `banner`, `header`, `footer`, `dock`, `onRefresh` and `scroll` are for full pages.

While what a page shows is still being read, give it `loading` rather than drawing a guess: `<Screen sheet area="water" loading />`.

**Do** start every page, sheet and form with `Screen`. **Don't** add safe-area padding or keyboard handling of your own.

## Header and SheetHeader

`Header` is a page's title, with a line under it and room on the right for buttons. It is already the largest text on the page, so it grows to twice its size at most. `SheetHeader` is every sheet's and form's title, always with the same round close button. Once the sheet has opened, a screen reader is moved to its title, so the first words heard are what the sheet is. Leave out `title` for a sheet whose rows name themselves: only the close button shows.

On a `Screen` with an `area`, `SheetHeader` is a block of that colour, with the area's shape (or the screen's `shape`) in its corner.

For a sheet of your own, `useSpokenTitle(open)` returns a ref to give its title `Text`. About 400 milliseconds after the sheet opens, once it has slid in, a screen reader is moved to that title. Pass `open` as false while a sheet that stays mounted is hidden; it is `true` when left out.

<!-- example: sheet-header -->

<!-- example: header-and-section -->

```tsx
<Header title="Garden" subtitle="12 plants" right={<IconButton icon="plus" label="Add plant" onPress={add} />} />
<SheetHeader title="Edit plant" subtitle="Last watered 09:10" onClose={close} />
<SheetHeader onClose={close} /> {/* only the close button, for a sheet whose rows name themselves */}
```

<!-- example: sheet-header-close -->

### Props

**Header**

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The page's title, announced as a heading. It grows with the text size to twice its size at most. |
| `subtitle` | `RichText` | none | A muted line under the title: a string, or runs with italic for a botanical name. |
| `right` | `ReactNode` | none | One or two buttons on the right. |

**SheetHeader**

| Prop | Type | Default | Use |
|---|---|---|---|
| `onClose` | `() => void` | required | Called when the close button is tapped. |
| `title` | `string` | none | The sheet's or form's title, announced as a heading. A screen reader is moved to it once the sheet has opened. Leave it out to show only the close button. |
| `subtitle` | `string` | none | A muted line under the title. |
| `closeLabel` | `string` | `'Close'` | What a screen reader says for the close button. |

**Do** close a form through one helper that knows where to go when there is nothing behind it (as when it opened from a link), not `router.back()`.

## Section

A titled group, with an optional action on the right of the title, such as an "Add" link. The heading is in ink, a step stronger than a field's label in `muted` just under it, so the two never read alike.

```tsx
<Section title="Due today" action={<Button label="Add" kind="quiet" size="sm" onPress={add} />}>
  <ListGroup>…</ListGroup>
</Section>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The group's name, announced as a heading. |
| `children` | `ReactNode` | required | The group's content. |
| `action` | `ReactNode` | none | One action on the right of the title, such as an "Add" link. |

**Do** name the group in a few words: "Due today". **Don't** put more than one action beside the title.

## BackButton and Pager

`BackButton` is a text link back, for a pushed page without a native header: an arrow and the words in the accent colour. Name where it goes: "Settings" reads as "Back to Settings". `Pager` puts previous and next arrows around a label such as a day; leave out a handler to hide that arrow. A hidden arrow keeps its space, so the label stays centred.

<!-- example: back-and-pager -->

```tsx
<BackButton label="Settings" onPress={() => router.back()} />
<Pager label="Tue 3 Mar" onPrevious={dayBefore} onNext={isToday ? undefined : dayAfter} previousLabel="Day before" nextLabel="Day after" />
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

**Do** name where a `BackButton` goes: "Settings". **Don't** write "Back" in its label: a screen reader already says "Back to".

## ChoiceSheet and useConfirm

A short question with a full-width button for each answer and Cancel last, sliding up from the bottom, drawn the same on both phones instead of the system dialog. An answer is a `secondary` button on the quiet fill, or a filled red one with `danger`. It closes any open keyboard as it opens and moves a screen reader to its question. VoiceOver is kept inside the panel. A tap on the dimmed page above it cancels, but that page is no stop for a screen reader: Cancel, VoiceOver's two-finger scrub and Android's back do that. With Reduce Motion on, it appears without sliding or fading.

<!-- example: choice-sheet -->

```tsx
<ChoiceSheet visible={asking} onClose={() => setAsking(false)} title="Change which dates?" choices={[
  { label: 'Only Tue 3 Mar', onPress: changeOne },
  { label: 'This and later dates', onPress: changeLater },
]} />
```

`useConfirm` is the common case, a question with one red answer:

```tsx
const [ask, sheet] = useConfirm();

async function remove() {
  if (!(await ask({ title: 'Delete this plant?', message: 'Its history is deleted too. This cannot be undone.', confirm: 'Delete plant' }))) return;
  await deletePlant(id);
}

return <Screen>{/* … */}{sheet}</Screen>;
```

### Props

**ChoiceSheet**

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The question. |
| `choices` | `Choice[]` | required | The answers, each a `label`, an `onPress` and an optional `danger` for a filled red button. Each label must be different. |
| `visible` | `boolean` | required | Whether the sheet is shown. |
| `onClose` | `() => void` | required | Hides the sheet. Called first whichever way it closes, before a choice acts. |
| `message` | `string` | none | What the choice does, in a sentence or two under the title. |
| `area` | `Area` | none | Puts the title and message on that area's block. |
| `cancelLabel` | `string` | `'Cancel'` | The words on the last button. |
| `onCancel` | `() => void` | none | Called after `onClose` when the sheet is left without a choice. |

**useConfirm**

The hook takes nothing and returns `[ask, sheet]`. Render `sheet` once anywhere in the screen. `ask` takes one `Question`, an object with these fields, and resolves `true` for the red answer and `false` for Cancel, a tap above the sheet or Android's back. The sheet keeps its words while it fades out.

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The question. |
| `confirm` | `string` | required | The words on the red answer, such as "Delete plant". |
| `message` | `string` | none | What the action does, in a sentence or two under the title. |
| `area` | `Area` | none | Puts the title and message on that area's block. |
| `cancelLabel` | `string` | `'Cancel'` | The words on the last button. |

**Do** ask only before something Undo cannot reverse, or for a choice of scope ("Change which dates?"). **Don't** ask before everyday actions: do them, then offer Undo on a toast.

## ActionSheet

The things that can be done to one item, as a list that slides up from a "More" button: a symbol and two or three words each, Cancel last. Each action closes the sheet, then acts. It shares `ChoiceSheet`'s panel, so it also closes the keyboard as it opens, moves a screen reader to its `title`, and closes on a tap above it, Cancel, VoiceOver's two-finger scrub or Android's back. A `danger` action's symbol and words are in the danger colour.

<!-- example: action-sheet -->

```tsx
const [more, setMore] = useState(false);

<IconButton icon="more" label="More for Basil" onPress={() => setMore(true)} />
<ActionSheet visible={more} onClose={() => setMore(false)} title="Basil" actions={[
  { label: 'Edit plant', icon: 'edit', onPress: edit },
  { label: 'Share plant', icon: 'share', onPress: share },
  { label: 'Delete plant', icon: 'trash', danger: true, onPress: remove },
]} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `actions` | `SheetAction[]` | required | Each action's `label`, `onPress`, optional `icon` (an `IconName`) and `danger`. Each label must be different. |
| `visible` | `boolean` | required | Whether the sheet is showing. |
| `onClose` | `() => void` | required | Hides the sheet. Called before an action acts, and for Cancel or a tap above the sheet. |
| `title` | `string` | none | What the actions apply to, such as the item's name. |
| `cancelLabel` | `string` | `'Cancel'` | The last button's words. |

**Do** put the action people use most on the item itself, and the rest here. **Don't** hide a page's one main action in the sheet, or list more than about five. A `danger` action that Undo cannot put back still asks first, with `useConfirm`.

## WarningBanner

A small calm pill under the status bar for a state that affects the whole app, such as being offline. A few words, one line. With `onPress` it is a button that leads to where the state can be dealt with; without it, it is a notice read as an alert, never a button switched off. The pill sits on a strip of the page colour with a hairline under it, so content scrolls under the strip rather than meeting the pill's edge.

<!-- example: warning-banner -->

```tsx
<Screen banner={offline ? <WarningBanner message="Offline. Changes will sync." /> : null}>
<WarningBanner icon="alert" message="Backup is off" onPress={openBackup} hint="Opens backup settings" />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string` | required | The state, in a few words that fit on one line. |
| `icon` | `IconName` | `'offline'` | The symbol before the words. |
| `onPress` | `() => void` | none | Makes the pill a button that leads to where the state can be dealt with. |
| `hint` | `string` | none | A spoken line that says where a tap leads. Used only with `onPress`. |

**Do** keep it to a few words on one line. **Don't** use it for something that has happened and passed: that is a toast.
