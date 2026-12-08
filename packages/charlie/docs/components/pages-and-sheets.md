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

## Header and SheetHeader

`Header` is a page's title, with a line under it and room on the right for buttons. `SheetHeader` is every sheet's and form's title, always with the same round close button.

<!-- example: sheet-header -->

```tsx
<Header title="Garden" subtitle="12 plants" right={<IconButton icon="plus" label="Add plant" onPress={add} />} />
<SheetHeader title="Edit plant" subtitle="Last watered 09:10" onClose={close} />
```

**Do** close a form through one helper that knows where to go when there is nothing behind it (as when it opened from a link), not `router.back()`.

## Section

A titled group, with an optional action on the right of the title, such as an "Add" link.

```tsx
<Section title="Due today" action={<Button label="Add" kind="quiet" size="sm" onPress={add} />}>
  <ListGroup>…</ListGroup>
</Section>
```

## BackButton and Pager

`BackButton` is a text link back, for a pushed page without a native header. Name where it goes: "Settings" reads as "Back to Settings". `Pager` puts previous and next arrows around a label such as a day; leave out a handler to hide that arrow.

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

**Do** ask only before something Undo cannot reverse, or for a choice of scope ("Change which dates?"). **Don't** ask before everyday actions: do them, then offer Undo on a toast.

## WarningBanner

A small calm pill under the status bar for a state that affects the whole app, such as being offline. A few words, one line. With `onPress` it leads to where the state can be dealt with.

```tsx
<Screen banner={offline ? <WarningBanner message="Offline. Changes will sync." /> : null}>
```
