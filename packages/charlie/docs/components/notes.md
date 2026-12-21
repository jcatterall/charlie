# Notes

A note people write and come back to: a large title, plain lines, bulleted lists, checklists and bold, saved as they type. `NoteRow` lists the notes, and is in the main import. The editor has an import of its own, `@jcatterall/charlie/notes`, so an app without notes never loads it.

## Before you start

The editor is a web page inside the app, drawn by [TenTap](https://github.com/10play/10Tap-Editor) (MIT). It needs two more packages:

```bash
npx expo install react-native-webview
npm install @10play/tentap-editor
```

Both hold native code, so the app needs a new native build, and an update over the air to an older build would fail. The editor adds about 1.2 MB to the app's JavaScript. It runs on iPhone and Android, not on the web, so there is no live example of it on this page.

Import `@jcatterall/charlie/notes` only in the screen that edits a note.

## NoteRow

One note in a `ListGroup`: its title, then when it was edited and the next line of its text, each kept to one line. A screen reader hears all three as one button.

<!-- example: note-rows -->

```tsx
<ListGroup>
  {notes.map((n) => (
    <NoteRow key={n.id} title={n.title} date="Tuesday" preview={n.nextLine} onPress={() => open(n.id)} onLongPress={() => askToDelete(n.id)} />
  ))}
</ListGroup>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The note's first line. "New note" when it has none. |
| `date` | `string` | required | When it was last edited, in a word or two. |
| `preview` | `string` | required | The line after the title. |
| `onPress` | `() => void` | required | Opens the note. |
| `onLongPress` | `() => void` | none | What a long press does. |
| `longPressLabel` | `string` | `'Delete'` | Names the long press, offered to a screen reader as an action. |

**Do** offer the long press's job inside the note too: nothing on screen says it is there.

## useSavedNote

An editor that saves as you type, with no Save button. Give what it returns to `NoteEditorView`.

```tsx
import { NoteEditorView, useSavedNote } from '@jcatterall/charlie/notes';

function EditNote({ note }: { note: Note }) {
  const { editor, finish, discard } = useSavedNote({
    html: note.html,
    onSave: ({ html, text }) => saveNote(note.id, html, text),
    onSaveFailed: () => toast('Could not save the note'),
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

- **It saves half a second after the last letter**, and never for a note with no words or no change.
- **Call `finish` on every way out**: the back button, a swipe back and Android's back. With Expo Router, `usePreventRemove` catches them all. It saves the last words, then says `'kept'` or `'empty'`, so an empty note can be deleted. It never waits more than 1.5 seconds for the editor.
- **Call `discard` before deleting**, so words typed a moment ago are not saved back.
- **A failed save is kept.** `onSaveFailed` is told, and the same words are sent again on the next pause or on `finish`.
- **Another device's edit is shown** when `html` changes and everything typed here is saved. Words typed here and not yet saved win, so an edit made on both at once keeps the later save.
- **Give each note its own `key`**: the note is read once, when the editor opens.

### Options

| Option | Type | Default | Use |
|---|---|---|---|
| `html` | `string` | required | The note as it is stored now, `''` for a new one. A new note opens on its title line with the keyboard up. |
| `onSave` | `(content: NoteContent) => Promise<unknown>` | required | Stores the note. |
| `onSaveFailed` | `(error: unknown) => void` | required | Tells the person their words are not saved. |
| `saveAfterMs` | `number` | `500` | The pause after the last letter. |
| `titlePlaceholder` | `string` | `'Title'` | Shown on the empty first line. |
| `bodyPlaceholder` | `string` | `'Note'` | Shown where the body goes. |

It returns `editor`, `finish: () => Promise<'empty' | 'kept'>` and `discard: () => void`.

**Types**: `NoteContent` is `{ html: string; text: string }`: `html` opens the note again, `text` is for its title, its preview and searching. `NotePlaceholders` is the last two options.

**The HTML is the person's own words.** Show it only in this editor. Drawn on a web page it must be cleaned first, as any HTML someone typed.

## NoteEditorView

The whole screen: a bar with the way back, Delete and, while typing, Done; a muted caption; the note; and the three formats above the keyboard. It fills the screen and scrolls itself, so it does not go inside `Screen`.

The formats are Checklist, Bulleted list and Bold, few enough to fit on one line on a narrow phone. The first line is the title. The words take the phone's own font, because a web page cannot reach the app's font files, and the theme's colours, which change with light and dark while the note is open.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `editor` | `EditorBridge` | required | From `useSavedNote` or `useNoteEditor`. |
| `backLabel` | `string` | required | The page behind, by name: "Notes". |
| `onBack` | `() => void` | required | Leaves the note. |
| `onDelete` | `() => void` | none | Shows the delete button. Leave it out for a note not saved yet. |
| `deleteLabel` | `string` | `'Delete note'` | What a screen reader says for that button. |
| `caption` | `string` | none | One line above the note, such as when it was last edited. |

**Do** ask before deleting, or show a toast with Undo. **Don't** add a Save button: people stop trusting a note that saves itself if it also asks.

## useNoteEditor

The editor alone, for an app that saves in its own way. It takes `initialHtml`, `onChange` (called after each change, with nothing) and the two placeholders, and returns the editor. Read the words with `await editor.getHTML()` and `await editor.getText()`.
