import {
  CoreBridge, DEFAULT_TOOLBAR_ITEMS, editorHtml, EditorKeyboardAvoidingView, PlaceholderBridge, RichText, TenTapStartKit, Toolbar, useBridgeState, useEditorBridge,
  type EditorBridge, type EditorBridgeOptions,
} from '@10play/tentap-editor';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from './components/layout';
import { Icon, Text } from './components/primitives';
import { DOUBLE_TAP_MS } from './components/taps';
import { controlSize, pressFade, space, touch, useColors, useTheme, type Neutrals, type NeutralName } from './theme';

/** The formats a note needs, few enough that the bar fits on one line on a narrow phone, each with the name a screen reader says. */
const TOOLS = ([['Task list', 'Checklist'], ['Bullet list', 'Bulleted list'], ['Bold', 'Bold']] as const).flatMap(([from, label]) => {
  const item = DEFAULT_TOOLBAR_ITEMS.find((i) => i.label === from);
  return item ? [{ ...item, label }] : [];
});

const TICK = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M5 12.5l4.5 4.5L19 7.5' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/></svg>")`;

/** The words inside the editor are drawn by a web view, so they take the phone's own font: the app's font files are not there. */
const css = (body: string) => `
  * { font-family: -apple-system, system-ui, Roboto, sans-serif; }
  body { background: var(--bg); color: var(--ink); font-size: 17px; line-height: 1.45; padding: 0 4px; }
  h1 { font-size: 28px; line-height: 1.2; font-weight: 800; margin: 8px 0 6px; }
  h2 { font-size: 22px; font-weight: 700; margin: 12px 0 4px; }
  h3, h4, h5, h6 { font-size: 19px; font-weight: 700; margin: 10px 0 4px; }
  p { margin: 0 0 4px; }
  a { color: var(--accent); }
  ul[data-type="taskList"] { list-style: none; padding-left: 0; margin: 4px 0; }
  ul[data-type="taskList"] li { display: flex; align-items: flex-start; gap: 10px; margin: 6px 0; }
  /* The space round a circle ticks it too, up to the next row and the words. */
  ul[data-type="taskList"] li > label { flex: none; padding: 7px 10px 7px 12px; margin: -6px -10px -7px -12px; }
  ul[data-type="taskList"] li > div { flex: 1; }
  ul[data-type="taskList"] li > label input { -webkit-appearance: none; appearance: none; width: 22px; height: 22px; margin: 0; border-radius: 50%;
    border: 1.5px solid var(--outline); background: transparent; }
  ul[data-type="taskList"] li > label input:checked { border-color: var(--okButton); background: var(--okButton); }
  ul[data-type="taskList"] li > label input:checked::after { content: ''; display: block; width: 100%; height: 100%; background: var(--onOkButton);
    -webkit-mask: ${TICK} center / 14px no-repeat; mask: ${TICK} center / 14px no-repeat; }
  ul[data-type="taskList"] li[data-checked="true"] > div { color: var(--muted); }
  /* The body selector outranks the editor's own pale grey. */
  body .is-editor-empty:first-child::before { color: var(--placeholder); }
  /* Names where the body goes: under a title with nothing after it, then on the empty line after it. */
  h1:first-child:last-child::after { content: ${JSON.stringify(body)}; display: block; margin-top: 14px; font-size: 17px; line-height: 1.45; font-weight: 400;
    color: var(--placeholder); pointer-events: none; }
  h1:first-child + p:last-child:has(> br.ProseMirror-trailingBreak:only-child)::before { content: ${JSON.stringify(body)}; color: var(--placeholder); float: left; height: 0; pointer-events: none; }
`;

const NOTE_COLOURS: NeutralName[] = ['bg', 'ink', 'muted', 'placeholder', 'outline', 'accent', 'okButton', 'onOkButton'];
/** The colours the styles above read. Sent on their own, so they can change with the phone's light or dark setting while a note is open. */
const colourVars = (color: Neutrals) => `:root { ${NOTE_COLOURS.map((name) => `--${name}: ${color[name]};`).join(' ')} }`;

type Bridges = EditorBridgeOptions['bridgeExtensions'];
// Typed by hand: inferring the list is too deep for TypeScript.
const bridges = (title: string, body: string) =>
  [...TenTapStartKit, CoreBridge.configureCSS(css(body)), PlaceholderBridge.configureExtension({ placeholder: title })] as Bridges;

/**
 * The editor's page, refused anything from the web: a picture pasted into a note would otherwise be fetched from its website each time the
 * note is opened, which tells that site when, and from where. For an editor of your own, pass it as TenTap's `customSource`.
 */
export const NOTE_PAGE = editorHtml.replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="img-src data:; media-src data:; font-src data:; frame-src 'none'; connect-src 'none'">`);

const editorTheme = (color: Neutrals, corner: number) => ({
  webview: { backgroundColor: color.bg },
  webviewContainer: { backgroundColor: color.bg },
  toolbar: {
    toolbarBody: { backgroundColor: color.surface, borderTopColor: color.line, borderBottomWidth: 0, height: touch + space.xs },
    toolbarButton: { backgroundColor: color.surface, paddingHorizontal: space.xs },
    iconWrapper: { backgroundColor: color.surface, width: touch, height: touch, borderRadius: corner, alignItems: 'center', justifyContent: 'center' },
    iconWrapperActive: { backgroundColor: color.fill },
    // A list cannot go on the title line, but the icons stay in full ink so the bar never looks switched off.
    icon: { tintColor: color.ink, width: 30, height: 30 },
    iconDisabled: { tintColor: color.ink },
    iconWrapperDisabled: { opacity: 1 },
  },
}) as unknown as EditorBridgeOptions['theme'];

/** The names shown where nothing is typed yet: the large first line, and the lines under it. */
export type NotePlaceholders = { titlePlaceholder?: string; bodyPlaceholder?: string };

/**
 * The rich text editor for one note, for `NoteEditorView`. An empty note starts on a title line with the keyboard up. This is the
 * editor alone: `useSavedNote` adds saving as you type. `initialHtml` and the placeholders are read once.
 */
export function useNoteEditor({ initialHtml, onChange, titlePlaceholder = 'Title', bodyPlaceholder = 'Note' }: { initialHtml: string; onChange: () => void } & NotePlaceholders): EditorBridge {
  const color = useColors();
  const { radius } = useTheme();
  const theme = useMemo(() => editorTheme(color, radius.sm), [color, radius.sm]);
  const [bridgeExtensions] = useState(() => bridges(titlePlaceholder, bodyPlaceholder));
  const editor = useEditorBridge({ autofocus: !initialHtml, avoidIosKeyboard: true, initialContent: initialHtml || '<h1></h1>', bridgeExtensions, customSource: NOTE_PAGE, theme, onChange });
  useEffect(() => {
    editor.injectCSS(colourVars(color), 'note-colours');
  }, [editor, color]);
  return editor;
}

/** A note as the editor gives it: `html` to open it again, `text` for a title, a preview and searching. */
export type NoteContent = { html: string; text: string };

/** How long the editor has to give its words when a note is left, before the last ones it gave are used. */
const LEAVE_MS = 1500;

/**
 * An editor that saves as you type, `saveAfterMs` after the last letter, and never for a note with no words or no change.
 *
 * `html` is the note as it is stored now. When it changes to words this editor did not write, such as an edit from another device,
 * they are shown if everything typed here is saved; words typed here and not yet saved win. Give a different note its own `key`.
 *
 * Call `finish` when the note is left, by any route, and wait for it: it saves the last words and says whether the note is empty, so
 * the app can delete it. Call `discard` before deleting the note, so nothing typed is saved back. A failed `onSave` goes to
 * `onSaveFailed`, and the same words are sent again on the next pause or on `finish`.
 */
export function useSavedNote({ html, onSave, onSaveFailed, saveAfterMs = 500, ...placeholders }: {
  html: string;
  onSave: (content: NoteContent) => Promise<unknown>;
  onSaveFailed: (error: unknown) => void;
  saveAfterMs?: number;
} & NotePlaceholders): { editor: EditorBridge; finish: () => Promise<'empty' | 'kept'>; discard: () => void } {
  const [initial] = useState(html);
  const saved = useRef(initial);
  /** Every version this editor wrote or showed, so its own save coming back is never taken for someone else's edit. */
  const ours = useRef(new Set([initial]));
  const latest = useRef<NoteContent | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const discarded = useRef(false);

  const editor = useNoteEditor({
    initialHtml: initial,
    onChange: () => {
      stop();
      timer.current = setTimeout(() => void capture().then(store), saveAfterMs);
    },
    ...placeholders,
  });

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const capture = async (): Promise<NoteContent> => {
    const [now, text] = await Promise.all([editor.getHTML(), editor.getText()]);
    latest.current = { html: now, text };
    return latest.current;
  };
  const store = async (content: NoteContent) => {
    if (discarded.current || content.html === saved.current || !content.text.trim()) return;
    const before = saved.current;
    saved.current = content.html;
    ours.current.add(content.html);
    try {
      await onSave(content);
    } catch (e) {
      // Not saved, so not counted as saved, unless newer words have been since.
      if (saved.current === content.html) saved.current = before;
      onSaveFailed(e);
    }
  };

  useEffect(() => {
    if (ours.current.has(html)) return;
    void capture().then((shown) => {
      if (discarded.current || shown.html !== saved.current) return;
      ours.current.add(html);
      saved.current = html;
      latest.current = null;
      editor.setContent(html);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once for each version stored
  }, [html]);

  return {
    editor,
    finish: async () => {
      stop();
      const content = (await Promise.race([capture(), new Promise<null>((done) => setTimeout(() => done(null), LEAVE_MS))])) ?? latest.current;
      if (content && !content.text.trim()) return 'empty';
      if (content) await store(content);
      return 'kept';
    },
    discard: () => {
      stop();
      discarded.current = true;
    },
  };
}

/**
 * A full-screen note, edited in place: a top bar with the way back, a button to delete it and, while typing, Done; then a muted
 * caption, the note, and the formats above the keyboard. Use it as the whole screen, not inside `Screen`: the editor scrolls itself.
 */
export function NoteEditorView({ editor, backLabel, onBack, onDelete, deleteLabel = 'Delete note', caption }: {
  editor: EditorBridge;
  /** The page behind, by name: "Notes". */
  backLabel: string;
  onBack: () => void;
  /** Left out for a note not saved yet, which has nothing to delete. */
  onDelete?: () => void;
  deleteLabel?: string;
  /** One line above the note, such as when it was last edited. */
  caption?: string;
}) {
  const color = useColors();
  const { isFocused } = useBridgeState(editor);
  const insets = useSafeAreaInsets();
  const hitSlop = (touch - controlSize) / 2;
  // Done goes once tapped and Delete moves into its place, under the second tap of a double tap. Only a finger's tap counts.
  const doneTouched = useRef(-Infinity);
  const askDelete = () => { if (performance.now() - doneTouched.current >= DOUBLE_TAP_MS) onDelete?.(); };
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: color.bg }}>
      {/* Lined up at the foot, because `BackButton` has a margin above it. */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: space.lg, gap: space.lg, minHeight: touch + space.xs }}>
        <View style={{ flex: 1 }}><BackButton label={backLabel} onPress={onBack} /></View>
        {onDelete ? (
          <Pressable onPress={askDelete} accessibilityRole="button" accessibilityLabel={deleteLabel} hitSlop={hitSlop}
            style={({ pressed }) => ({ width: controlSize, height: controlSize, alignItems: 'center', justifyContent: 'center', opacity: pressed ? pressFade.strongest : 1 })}>
            <Icon name="trash" size={22} tint={color.accent} />
          </Pressable>
        ) : null}
        {/* The return key adds a line, so this is the way to put the keyboard away without leaving the note. */}
        {isFocused ? (
          <Pressable onPress={() => editor.blur()} onTouchEnd={() => { doneTouched.current = performance.now(); }} accessibilityRole="button" accessibilityLabel="Done" hitSlop={hitSlop}
            style={({ pressed }) => ({ minWidth: controlSize, minHeight: controlSize, alignItems: 'center', justifyContent: 'center', opacity: pressed ? pressFade.strongest : 1 })}>
            <Text variant="bodyStrong" tone="accent">Done</Text>
          </Pressable>
        ) : null}
      </View>
      {caption ? <Text variant="caption" tone="muted" align="center">{caption}</Text> : null}
      <EditorKeyboardAvoidingView style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: space.md }}><RichText editor={editor} showsHorizontalScrollIndicator={false} /></View>
        {/* A row, so the toolbar's sideways list keeps its own height instead of stretching down the screen. */}
        <View style={{ flexDirection: 'row' }}>
          {/* Shown whenever the note is being edited, not only above a docked keyboard: a floating keyboard, common on Android, never reports one. */}
          <Toolbar editor={editor} items={TOOLS} hidden={!isFocused} />
        </View>
      </EditorKeyboardAvoidingView>
      {/* The bottom inset continues the toolbar's colour while it shows, so the bar has no second band under it. */}
      <View style={{ height: insets.bottom, backgroundColor: isFocused ? color.surface : color.bg }} />
    </SafeAreaView>
  );
}
