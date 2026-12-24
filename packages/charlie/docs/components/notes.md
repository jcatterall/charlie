# Notes

These components let people write notes and come back to them: a large title, plain lines, bulleted lists, checklists and bold, saved as they type. `NoteRow` lists the notes and is in the main import. The editor has its own import, `@jcatterall/charlie/notes`, so an app without notes never loads it.

## Before you start

The editor is a web page inside the app, drawn by [TenTap](https://github.com/10play/10Tap-Editor) (MIT). It needs two more packages:

```bash
npx expo install react-native-webview
npm install @10play/tentap-editor
```

- **Both hold native code.** The app needs a new native build, and an over-the-air update to an older build would fail.
- **It adds about 1.2 MB** to the app's JavaScript. Import `@jcatterall/charlie/notes` only in the screen that edits a note.
- **It runs on iPhone and Android, not on the web**, so this page has no live example of the editor.

## NoteRow

`NoteRow` is one note in a `ListGroup`. It shows the note's title, then when it was edited and the line after the title. Each is kept to one line. A screen reader hears all three as one button.

<!-- example: note-rows -->

```tsx
<ListGroup>
  {notes.map((note) => (
    <NoteRow key={note.id} title={note.title || 'New note'} date={editedLabel(note.editedAt)} preview={note.secondLine}
      onPress={() => openNote(note.id)} onLongPress={() => askToDelete(note.id)} />
  ))}
</ListGroup>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The note's first line. Pass "New note" when it has none. |
| `date` | `string` | required | When it was last edited, in a word or two: "Tuesday", "12 Feb". |
| `preview` | `string` | required | The line after the title. |
| `onPress` | `() => void` | required | Opens the note. |
| `onLongPress` | `() => void` | none | What a long press does. |
| `longPressLabel` | `string` | `'Delete'` | Names the long press. A screen reader offers it as an action. |

**Do** also offer the long press's job inside the note, such as a delete button. Nothing on screen tells people the long press is there.

## useSavedNote

`useSavedNote` gives you an editor that saves as the person types, with no Save button. Pass what it returns to `NoteEditorView`.

```tsx
import { NoteEditorView, useSavedNote } from '@jcatterall/charlie/notes';

function EditNote({ note }: { note: Note }) {
  const { editor, finish, discard } = useSavedNote({
    html: note.html,
    onSave: ({ html, text }) => saveNote(note.id, html, text),
    onSaveFailed: () => toast({ message: 'Could not save the note' }),
  });

  const leave = async () => {
    if ((await finish()) === 'empty') await deleteNote(note.id);
    router.back();
  };
  const remove = async () => {
    discard();
    await deleteNote(note.id);
    router.back();
  };

  return <NoteEditorView editor={editor} backLabel="Notes" onBack={leave} onDelete={remove} caption="Edited Tuesday at 10:20" />;
}
```

How saving works:

1. **It saves half a second after the last key press.** It never saves a note with no words, or with no change.
2. **Call `finish` on every way out**: the back button, a swipe back and Android's back button. With Expo Router, `usePreventRemove` catches all of them. `finish` saves the last words, then returns `'kept'` or `'empty'`, so you can delete an empty note. It never waits more than 1.5 seconds for the editor.
3. **Call `discard` before deleting**, so words typed a moment ago are not saved back.
4. **A failed save is kept.** `onSaveFailed` is called, and the same words are sent again at the next pause or on `finish`.
5. **An edit from another device is shown** when `html` changes and everything typed here is saved. Words typed here and not yet saved win, so if both devices edit at once, the later save is kept.

**Give each note its own `key`**, such as `key={note.id}`. The note is read once, when the editor opens.

### Options

| Option | Type | Default | Use |
|---|---|---|---|
| `html` | `string` | required | The note as stored now, or `''` for a new one. A new note opens on its title line with the keyboard up. |
| `onSave` | `(content: NoteContent) => Promise<unknown>` | required | Stores the note. |
| `onSaveFailed` | `(error: unknown) => void` | required | Tells the person their words are not saved. |
| `saveAfterMs` | `number` | `500` | How long to wait after the last key press before saving, in milliseconds. |
| `titlePlaceholder` | `string` | `'Title'` | Shown on the empty first line. |
| `bodyPlaceholder` | `string` | `'Note'` | Shown where the body goes. |

It returns `editor`, `finish: () => Promise<'empty' | 'kept'>` and `discard: () => void`.

**Types**: `NoteContent` is `{ html: string; text: string }`. Store `html` to open the note again; use `text` for its title, its preview and search. `NotePlaceholders` is the last two options.

**The HTML is the person's own words.** Show it only in this editor. To show it on a web page, clean it first, as with any HTML someone typed.

## NoteEditorView

`NoteEditorView` is the whole note screen. It has a top bar with the way back, Delete and, while typing, Done. Under that are a muted caption, the note, and three format buttons above the keyboard. It fills the screen and scrolls itself, so do not put it inside `Screen`.

- **The formats are Checklist, Bulleted list and Bold**, few enough to fit on one line on a narrow phone.
- **The first line is the title.**
- **The words use the phone's own font**, because a web page cannot reach the app's font files.
- **The colours are the theme's**, and change between light and dark while the note is open.
- **Nothing is loaded from the web.** A picture pasted in from a website stays in the note's HTML but is not fetched, so no website learns when the note is opened.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `editor` | `EditorBridge` | required | From `useSavedNote` or `useNoteEditor`. |
| `backLabel` | `string` | required | The name of the page behind: "Notes". |
| `onBack` | `() => void` | required | Leaves the note. |
| `onDelete` | `() => void` | none | Shows the delete button. Leave it out for a note not saved yet. |
| `deleteLabel` | `string` | `'Delete note'` | What a screen reader says for the delete button. |
| `caption` | `string` | none | One line above the note, such as when it was last edited. |

**Do** ask before deleting, or show a toast with Undo. **Don't** add a Save button: people stop trusting a note that saves itself if it also asks them to save.

## useNoteEditor

`useNoteEditor` is the editor without saving, for an app that saves in its own way. It takes `initialHtml`, `onChange` (called with no arguments after each change) and the two placeholders, and returns the editor. Read the words with `await editor.getHTML()` and `await editor.getText()`.

```tsx
const editor = useNoteEditor({ initialHtml: recipe.methodHtml, onChange: () => setDirty(true) });
```

For an editor of your own, built straight on TenTap's `useEditorBridge`, pass `NOTE_PAGE` as its `customSource`. It is TenTap's own page with everything from the web refused.
