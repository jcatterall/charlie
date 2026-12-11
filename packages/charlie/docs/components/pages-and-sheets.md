# Pages and sheets

## Screen

Every page, sheet and form starts with `Screen`. It sets the page colour, safe areas, scrolling and keyboard behaviour, which differ between iPhone and Android, so a screen never works around them itself.

| Use | Props |
|---|---|
| A tab's page | `tabs` (extra room so the last item clears the tab bar) |
| A bottom sheet that fits its content | `sheet` |
| A full-screen form | `modal`, with `header` pinned at the top and `footer` (the main button) pinned at the bottom |
| Pull to refresh | `onRefresh={() => reload()}` |
| An app-wide note above the content | `banner={<WarningBanner … />}` |
| Something floating within a thumb's reach | `dock` |
| A form for one area | `area="water"` |

```tsx
<Screen modal area="water"
  header={<SheetHeader title="Watering" onClose={close} />}
  footer={<><FormError message={error} /><Button label="Save watering" onPress={save} /></>}>
  <Section title="Amount"><Stepper value="250" unit="ml" label="water" onMinus={less} onPlus={more} /></Section>
</Screen>
```

With `area`, the `SheetHeader` becomes a block of that colour, and chosen chips and steppers take it too, so a light-mode sheet is never only black and white.

The modal's safe area always includes the top edge. A modal that opens first, from a link, shows full height and would otherwise put its title under the clock.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The page's content. |
| `scroll` | `boolean` | `true` | Puts the content in a scroll view. Turn it off for a page that fills a fixed height. |
| `tabs` | `boolean` | none | A page inside a tab bar: extra room at the bottom so the last item clears the bar. |
| `modal` | `boolean` | none | A full-screen form, with `header` pinned at the top and `footer` pinned at the bottom. |
| `sheet` | `boolean` | none | A bottom sheet that fits its content. |
| `onRefresh` | `() => Promise<unknown>` | none | Adds pull to refresh. |
| `banner` | `ReactNode` | none | Stays fixed above the content, such as a `WarningBanner`. |
| `header` | `ReactNode` | none | Pinned at the top, such as a `SheetHeader`. |
| `footer` | `ReactNode` | none | Pinned at the bottom, such as the main button. |
| `dock` | `ReactNode` | none | Floats over the bottom of the page, above the tab bar and within reach of a thumb. |
| `area` | `Area` | none | Makes it a form for that area: its `SheetHeader`, chosen chips and steppers take the area's colour. |
| `shape` | `Shape` | none | A picture for the header's corner in place of the area's shape. |

**Do** start every page, sheet and form with `Screen`. **Don't** add safe-area padding or keyboard handling of your own.

## Header and SheetHeader

`Header` is a page's title, with a line under it and room on the right for buttons. `SheetHeader` is every sheet's and form's title, always with the same round close button.

<!-- example: sheet-header -->

```tsx
<Header title="Garden" subtitle="12 plants" right={<IconButton icon="plus" label="Add plant" onPress={add} />} />
<SheetHeader title="Edit plant" subtitle="Last watered 09:10" onClose={close} />
```

### Props

**Header**

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The page's title. |
| `subtitle` | `RichText` | none | A muted line under the title: a string, or runs with italic for a botanical name. |
| `right` | `ReactNode` | none | One or two buttons on the right. |

**SheetHeader**

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The sheet's or form's title. |
| `onClose` | `() => void` | required | Called when the close button is tapped. |
| `subtitle` | `string` | none | A muted line under the title. |
| `closeLabel` | `string` | `'Close'` | What a screen reader says for the close button. |

**Do** close a form through one helper that knows where to go when there is nothing behind it (as when it opened from a link), not `router.back()`.

## Section

A titled group, with an optional action on the right of the title, such as an "Add" link.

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

`BackButton` is a text link back, for a pushed page without a native header. Name where it goes: "Settings" reads as "Back to Settings". `Pager` puts previous and next arrows around a label such as a day; leave out a handler to hide that arrow.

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

A short question with a full-width button for each answer and Cancel last, sliding up from the bottom, drawn the same on both phones instead of the system dialog.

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
| `choices` | `Choice[]` | required | The answers, each a `label`, an `onPress` and an optional `danger` for a filled red button. |
| `visible` | `boolean` | required | Whether the sheet is shown. |
| `onClose` | `() => void` | required | Hides the sheet. Called first whichever way it closes, before a choice acts. |
| `message` | `string` | none | What the choice does, in a sentence or two under the title. |
| `area` | `Area` | none | Puts the title and message on that area's block. |
| `cancelLabel` | `string` | `'Cancel'` | The words on the last button. |
| `onCancel` | `() => void` | none | Called after `onClose` when the sheet is left without a choice. |

**useConfirm**

The hook takes nothing and returns `[ask, sheet]`. `ask` takes one object with these fields, and resolves `true` for the red answer and `false` for Cancel.

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The question. |
| `confirm` | `string` | required | The words on the red answer, such as "Delete plant". |
| `message` | `string` | none | What the action does, in a sentence or two under the title. |
| `area` | `Area` | none | Puts the title and message on that area's block. |
| `cancelLabel` | `string` | `'Cancel'` | The words on the last button. |

**Do** ask only before something Undo cannot reverse, or for a choice of scope ("Change which dates?"). **Don't** ask before everyday actions: do them, then offer Undo on a toast.

## ActionSheet

The things that can be done to one item, as a list that slides up from a "More" button: a symbol and two or three words each, Cancel last. Each action closes the sheet, then acts.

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
| `actions` | `SheetAction[]` | required | Each action's `label`, `onPress`, optional `icon` and `danger`. |
| `visible` | `boolean` | required | Whether the sheet is showing. |
| `onClose` | `() => void` | required | Hides the sheet. Called before an action acts, and for Cancel. |
| `title` | `string` | none | What the actions apply to, such as the item's name. |
| `cancelLabel` | `string` | `'Cancel'` | The last button's words. |

**Do** put the action people use most on the item itself, and the rest here. **Don't** hide a page's one main action in the sheet, or list more than about five. A `danger` action that Undo cannot put back still asks first, with `useConfirm`.
## WarningBanner

A small calm pill under the status bar for a state that affects the whole app, such as being offline. A few words, one line. With `onPress` it leads to where the state can be dealt with.

```tsx
<Screen banner={offline ? <WarningBanner message="Offline. Changes will sync." /> : null}>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `message` | `string` | required | The state, in a few words that fit on one line. |
| `icon` | `IconName` | `'offline'` | The symbol before the words. |
| `onPress` | `() => void` | none | Makes the pill a button that leads to where the state can be dealt with. |
| `hint` | `string` | none | A spoken line that says where a tap leads. |

**Do** keep it to a few words on one line. **Don't** use it for something that has happened and passed: that is a toast.
