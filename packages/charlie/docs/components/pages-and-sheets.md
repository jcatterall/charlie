# Pages and sheets

Frame every page, sheet and form: the screen, its title, its groups, and the sheets that ask a question or offer actions.

## Screen

Start every page, sheet and form with `Screen`. It handles the page colour, safe areas, scrolling and the keyboard.

<!-- example: screen -->

```tsx
<Screen tabs>
  <Header
    title="Garden"
    right={<Button label="Add" size="sm" onPress={addPlant} />}
  />
  <ListGroup>…</ListGroup>
</Screen>
```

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
| `loading` | `boolean` | none | The content is still being read. The page is drawn empty, and its children appear once it is `false`. |

A `sheet` draws only its children. `banner`, `header`, `footer`, `dock`, `onRefresh` and `scroll` are for full pages.

**Do**
- Start every page, sheet and form with `Screen`.

**Don't**
- Add safe-area padding or keyboard handling of your own.

### Kinds of screen

| To make | Use |
|---|---|
| A tab's page | `tabs` |
| A short form of two or three fields | `sheet` |
| A longer form with its main button pinned | `modal`, with `header` and `footer` |
| A pushed page with its main button pinned | `footer` |
| A form about one [area](../areas-and-shapes.md), such as watering | `area="water"` |

```tsx
<Screen
  modal
  area="water"
  header={<SheetHeader title="Watering" onClose={close} />}
  footer={
    <>
      <FormError message={error} />
      <Button label="Save watering" onPress={save} />
    </>
  }>
  <Section title="Amount">
    <Stepper
      label="Water"
      value="250"
      unit="ml"
      onMinus={less}
      onPlus={more}
    />
  </Section>
</Screen>
```

### What floats over the page

Set these contexts once, around all pages, in the app's root layout.

| Context | Value | What it does |
|---|---|---|
| `BottomOverlay` | The height of anything floating over every page, such as a timer bar | Keeps the last item, a pinned footer and a `dock` clear of it. |
| `DockSpace` | A function given the docked bar's height, and 0 when it goes | Lets the app draw a toast above the docked bar. |
| `UnderSheet` | `true` while a bottom sheet is open | Hides every `Screen` under the sheet from screen readers. On Android, wrap the tab bar in `UnderSheetHidden` to hide it too. |

```tsx
<BottomOverlay.Provider value={timerBarHeight}>
  <DockSpace.Provider value={setDockHeight}>
    <UnderSheet.Provider value={sheetOpen}>
      <Stack />
    </UnderSheet.Provider>
  </DockSpace.Provider>
</BottomOverlay.Provider>
```

`<Stack />` here is Expo Router's, not charlie's.

### Good to know

- **Keyboard open**: a pinned `footer` moves above it, and a hidden focused field scrolls into view.
- **Closing the keyboard**: drag the page, or tap an empty part of a pinned header or footer.
- **Reduce Motion**: the page makes room for the keyboard at once, with no animation.
- **`aboveTabBar(bottomInset)`** returns how far up a docked bar of your own sits to clear an iPhone's floating tab bar.
- **`ScrollRefContext`** holds the page's scroll view, for a child that needs to scroll it. It is `null` on a `sheet` or when `scroll` is off.

## Header and SheetHeader

`Header` is a page's title, with room on the right for a button. `SheetHeader` is the title of a sheet or form, with a round close button.

<!-- example: header-and-section -->

<!-- example: sheet-header -->

```tsx
<Header
  title="Garden"
  subtitle="12 plants"
  right={<Button label="Add" size="sm" onPress={addPlant} />}
/>
<SheetHeader
  title="Edit plant"
  subtitle="Last watered 09:10"
  onClose={close}
/>
```

### Props

**Header**

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The page's title, announced as a heading. It grows with the text size to at most twice its size. |
| `subtitle` | `RichText` | none | A muted line under the title: a string, or runs with italic for a botanical name. |
| `right` | `ReactNode` | none | One button on the right: the thing the page adds, or "More" on a page about one thing. |

**SheetHeader**

| Prop | Type | Default | Use |
|---|---|---|---|
| `onClose` | `() => void` | required | Called when the close button is tapped. |
| `title` | `string` | none | The sheet's or form's title, announced as a heading. A screen reader moves to it once the sheet has opened. Leave it out to show only the close button. |
| `subtitle` | `string` | none | A muted line under the title. |
| `closeLabel` | `string` | `'Close'` | What a screen reader says for the close button. |

**Do**
- Close a form through one helper that knows where to go when nothing is behind it, as when a link opened it.

**Don't**
- Call `router.back()` directly.

<!-- example: sheet-header-close -->

### Good to know

- **No title**: leave out `title` when a sheet's rows name themselves. Only the close button shows.
- **With an area**: on a `Screen` with `area`, `SheetHeader` is a block of that colour, with its shape in the corner.
- **A sheet of your own**: put the ref from `useSpokenTitle(open)` on its title `Text`. A screen reader then moves to the title once the sheet has opened. Pass `false` while a mounted sheet is hidden.

## Section

A `Section` is a titled group, with an optional action on the right of the title.

<!-- example: section -->

```tsx
<Section
  title="Due today"
  action={
    <Button
      label="See all"
      kind="quiet"
      size="sm"
      onPress={openTasks}
    />
  }>
  <ListGroup>
    <GroupRow
      title="Water the basil"
      subtitle="Kitchen window"
      area="water"
      onPress={() => openTask('basil')}
    />
  </ListGroup>
</Section>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The group's name, announced as a heading. |
| `children` | `ReactNode` | required | The group's content. |
| `action` | `ReactNode` | none | One action on the right of the title, such as "See all". |

**Do**
- Name the group in a few words: "Due today".

**Don't**
- Put more than one action beside the title.

## BackButton and Pager

`BackButton` is a text link back, for a pushed page without a native header. `Pager` puts previous and next arrows around a label, such as a day.

<!-- example: back-and-pager -->

```tsx
<BackButton label="Settings" onPress={() => router.back()} />
<Pager
  label="Tue 3 Mar"
  onPrevious={showDayBefore}
  onNext={isToday ? undefined : showDayAfter}
  previousLabel="Day before"
  nextLabel="Day after"
/>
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

**Do**
- Name where a `BackButton` goes: "Settings".

**Don't**
- Write "Back" in its label, because a screen reader already says "Back to".

### Good to know

A `Pager`'s hidden arrow keeps its space, so the label stays centred.

## ChoiceSheet and useConfirm

A `ChoiceSheet` asks a short question from the bottom of the screen, with a button for each answer and Cancel last.

<!-- example: choice-sheet -->

```tsx
<ChoiceSheet
  visible={asking}
  onClose={() => setAsking(false)}
  title="Change which dates?"
  choices={[
    { label: 'Only Tue 3 Mar', onPress: changeOne },
    { label: 'This and later dates', onPress: changeLater },
  ]}
/>
```

### Props

**ChoiceSheet**

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The question. |
| `choices` | `Choice[]` | required | The answers. Each has a `label`, an `onPress`, and an optional `danger` for a filled red button. Each label must be different. |
| `visible` | `boolean` | required | Whether the sheet is shown. |
| `onClose` | `() => void` | required | Hides the sheet. Called first however it closes, before a choice acts. |
| `message` | `string` | none | What the choice does, in a sentence or two under the title. |
| `area` | `Area` | none | Puts the title and message on that area's block. |
| `cancelLabel` | `string` | `'Cancel'` | The words on the last button. |
| `onCancel` | `() => void` | none | Called after `onClose` when the sheet is left without a choice. |

**useConfirm**

`useConfirm()` returns `[ask, sheet]`. `ask` takes one `Question` object with these fields:

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The question. |
| `confirm` | `string` | required | The words on the red answer, such as "Delete plant". |
| `message` | `string` | none | What the action does, in a sentence or two under the title. |
| `area` | `Area` | none | Puts the title and message on that area's block. |
| `cancelLabel` | `string` | `'Cancel'` | The words on the last button. |

**Do**
- Ask only before something Undo cannot reverse, or for a choice of scope ("Change which dates?").

**Don't**
- Ask before everyday actions. Do them, then offer Undo on a toast.

### One red answer: useConfirm

Use it before a permanent delete. Render `sheet` once anywhere in the screen. `ask` resolves `true` for the red answer, and `false` for any other way out.

```tsx
const [ask, sheet] = useConfirm();

async function removePlant() {
  const sure = await ask({
    title: 'Delete this plant?',
    message: 'Its history goes too. This cannot be undone.',
    confirm: 'Delete plant',
  });
  if (sure) await deletePlant(id);
}

return <Screen>{/* … */}{sheet}</Screen>;
```

### How it opens and closes

- **On opening**, it closes the keyboard and moves a screen reader to the question.
- **To leave without answering**, use Cancel, tap the dimmed page, use Android's back or VoiceOver's two-finger scrub.
- **With Reduce Motion on**, it appears without sliding or fading.

## ActionSheet

An `ActionSheet` slides up from a "More" button and lists what can be done to one item. Each action closes the sheet, then runs.

<!-- example: action-sheet -->

```tsx
const [more, setMore] = useState(false);

<IconButton
  icon="more"
  label="More for Basil"
  onPress={() => setMore(true)}
/>
<ActionSheet
  visible={more}
  onClose={() => setMore(false)}
  title="Basil"
  actions={[
    { label: 'Edit plant', icon: 'edit', onPress: editPlant },
    { label: 'Share plant', icon: 'share', onPress: sharePlant },
    {
      label: 'Delete plant',
      icon: 'trash',
      danger: true,
      onPress: removePlant,
    },
  ]}
/>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `actions` | `SheetAction[]` | required | Each action's `label`, `onPress`, optional `icon` (an `IconName`) and `danger`. Each label must be different. |
| `visible` | `boolean` | required | Whether the sheet is showing. |
| `onClose` | `() => void` | required | Hides the sheet. Called before an action runs, and for Cancel or a tap above the sheet. |
| `title` | `string` | none | What the actions apply to, such as the item's name. |
| `cancelLabel` | `string` | `'Cancel'` | The words on the last button. |

**Do**
- Put the action people use most on the item itself, and the rest here.
- Ask with `useConfirm` before a `danger` action that Undo cannot reverse.

**Don't**
- Hide a page's one main action in the sheet.
- List more than about five actions.

### Good to know

It [opens and closes](#how-it-opens-and-closes) the same way as `ChoiceSheet`. A screen reader moves to its `title`, if it has one.

## WarningBanner

A `WarningBanner` is a small pill under the status bar for a state that affects the whole app, such as being offline.

<!-- example: warning-banner -->

```tsx
const banner = offline
  ? <WarningBanner message="Offline. Changes will sync." />
  : null;

<Screen banner={banner}>…</Screen>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string` | required | The state, in a few words that fit on one line. |
| `icon` | `IconName` | `'offline'` | The symbol before the words. |
| `onPress` | `() => void` | none | Makes the pill a button that leads to where the state can be fixed. |
| `hint` | `string` | none | A spoken line that says where a tap leads. Used only with `onPress`. |

**Do**
- Keep it to a few words on one line.

**Don't**
- Use it for something that has happened and passed: use a toast for that.

### Good to know

- **With `onPress`**, it is a button, 48 points to tap. Without it, it is a notice.
- **A screen reader** says it when it appears and when its words change.
