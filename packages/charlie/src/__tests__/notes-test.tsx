import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ListGroup, NoteRow } from '../components/lists';
import { NOTE_PAGE, NoteEditorView, useSavedNote, type NoteContent } from '../notes';
import { defaultTheme } from '../theme';
import { tapHeight, TOUCH } from './helpers';

/** The web view's editor, held as plain text: `type` is a person typing, `setContent` the app putting other words in. */
const mockEditor = {
  html: '', focused: false, answers: true, options: {} as { initialContent: string; autofocus: boolean; customSource: string; onChange: () => void }, css: [] as string[],
  getHTML: () => (mockEditor.answers ? Promise.resolve(mockEditor.html) : new Promise<string>(() => {})),
  getText: () => Promise.resolve(mockEditor.html.replace(/<[^>]*>/g, '')),
  setContent: (html: string) => { mockEditor.html = html; },
  injectCSS: (css: string) => { mockEditor.css.push(css); },
  blur: jest.fn(),
};
jest.mock('@10play/tentap-editor', () => {
  const { View } = jest.requireActual('react-native');
  return {
    // The real page. Its file is an ES module, which jest does not load.
    editorHtml: JSON.parse(/editorHtml = (".*")/.exec(jest.requireActual('node:fs').readFileSync(require.resolve('@10play/tentap-editor/src/simpleWebEditor/build/editorHtml'), 'utf8'))![1]!),
    DEFAULT_TOOLBAR_ITEMS: ['Bold', 'Italic', 'Task list', 'Bullet list'].map((label) => ({ label })), TenTapStartKit: [],
    CoreBridge: { configureCSS: (css: string) => { mockEditor.css.push(css); return {}; } }, PlaceholderBridge: { configureExtension: () => ({}) },
    EditorKeyboardAvoidingView: View, RichText: View,
    Toolbar: ({ hidden, items }: { hidden: boolean; items: { label: string }[] }) => (hidden ? null : items.map((i) => <View key={i.label} accessible accessibilityRole="button" accessibilityLabel={i.label} />)),
    useBridgeState: () => ({ isFocused: mockEditor.focused }),
    useEditorBridge: (options: typeof mockEditor.options) => {
      if (!mockEditor.options.onChange) mockEditor.html = options.initialContent;
      mockEditor.options = options;
      return mockEditor;
    },
  };
});

const editor = mockEditor as never;

beforeEach(() => {
  jest.useFakeTimers();
  Object.assign(mockEditor, { html: '', focused: false, answers: true, options: {}, css: [] });
  mockEditor.blur.mockClear();
});
afterEach(() => jest.useRealTimers());

const type = (html: string) => act(async () => { mockEditor.html = html; mockEditor.options.onChange(); });
const wait = (ms: number) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });

async function open(html: string, onSave = jest.fn<Promise<unknown>, [NoteContent]>(() => Promise.resolve())) {
  const onSaveFailed = jest.fn();
  const hook = await renderHook((p: { html: string }) => useSavedNote({ html: p.html, onSave, onSaveFailed }), { initialProps: { html } });
  return { ...hook, onSave, onSaveFailed };
}

describe('useSavedNote', () => {
  it('starts a new note on its title line with the keyboard up, and an old one without it', async () => {
    await open('');
    expect(mockEditor.options).toMatchObject({ initialContent: '<h1></h1>', autofocus: true });
    await open('<h1>Seeds</h1>');
    expect(mockEditor.options).toMatchObject({ initialContent: '<h1>Seeds</h1>', autofocus: false });
  });

  it('saves once, half a second after the last letter', async () => {
    const { onSave } = await open('');
    await type('<h1>Se</h1>');
    await wait(400);
    await type('<h1>Seeds</h1>');
    await wait(400);
    expect(onSave).not.toHaveBeenCalled();
    await wait(100);
    expect(onSave.mock.calls).toEqual([[{ html: '<h1>Seeds</h1>', text: 'Seeds' }]]);
  });

  it('saves nothing for a note with no words, and says it is empty when it is left', async () => {
    const { onSave, result } = await open('');
    await type('<h1> </h1>');
    await wait(500);
    expect(await result.current.finish()).toBe('empty');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('saves the last words when it is left before the pause, and does not save them twice', async () => {
    const { onSave, result } = await open('<h1>Seeds</h1>');
    await type('<h1>Seeds to buy</h1>');
    expect(await result.current.finish()).toBe('kept');
    await wait(1000);
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('is left with no save when nothing was changed', async () => {
    const { onSave, result } = await open('<h1>Seeds</h1>');
    expect(await result.current.finish()).toBe('kept');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('is left even when the editor never answers', async () => {
    const { result } = await open('<h1>Seeds</h1>');
    mockEditor.answers = false;
    const left = result.current.finish();
    await wait(1500);
    expect(await left).toBe('kept');
  });

  it('tells of a failed save, and sends the same words again', async () => {
    const { onSave, onSaveFailed, result } = await open('', jest.fn().mockRejectedValueOnce(new Error('Full')).mockResolvedValue(undefined));
    await type('<h1>Seeds</h1>');
    await wait(500);
    expect(onSaveFailed).toHaveBeenCalledWith(new Error('Full'));
    await result.current.finish();
    expect(onSave.mock.calls.map(([c]) => c.text)).toEqual(['Seeds', 'Seeds']);
  });

  it("shows another device's edit when everything here is saved, and saves nothing for it", async () => {
    const { rerender, onSave } = await open('<h1>Seeds</h1>');
    await rerender({ html: '<h1>Seeds and bulbs</h1>' });
    await wait(0);
    expect(mockEditor.html).toBe('<h1>Seeds and bulbs</h1>');
    await type('<h1>Seeds and bulbs, two trays</h1>');
    await wait(500);
    expect(onSave.mock.calls.map(([c]) => c.text)).toEqual(['Seeds and bulbs, two trays']);
  });

  it("keeps words typed here and not yet saved over another device's edit", async () => {
    const { rerender } = await open('<h1>Seeds</h1>');
    await type('<h1>Seeds to buy</h1>');
    await rerender({ html: '<h1>Seeds and bulbs</h1>' });
    await wait(0);
    expect(mockEditor.html).toBe('<h1>Seeds to buy</h1>');
  });

  it('does not take its own save coming back for an edit made elsewhere', async () => {
    const { rerender } = await open('');
    await type('<h1>Seeds</h1>');
    await wait(500);
    await type('<h1>Seeds to buy</h1>');
    await wait(500);
    await rerender({ html: '<h1>Seeds</h1>' });
    await wait(0);
    expect(mockEditor.html).toBe('<h1>Seeds to buy</h1>');
  });

  it('saves nothing after it is discarded', async () => {
    const { result, onSave } = await open('<h1>Seeds</h1>');
    await type('<h1>Seeds to buy</h1>');
    result.current.discard();
    await wait(1000);
    await result.current.finish();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('loads nothing from the web, so a pasted picture tells no website that the note was opened', async () => {
    await open('');
    expect(mockEditor.options.customSource).toBe(NOTE_PAGE);
    const head = NOTE_PAGE.indexOf('<head>');
    const policy = NOTE_PAGE.indexOf('http-equiv="Content-Security-Policy" content="img-src data:;');
    expect(head).toBeGreaterThan(-1);
    expect(policy).toBeGreaterThan(head);
    // Only what comes after the policy is held to it.
    expect(NOTE_PAGE.slice(head, policy)).not.toMatch(/<(script|img|link)/);
  });

  it("draws the note in the theme's colours", async () => {
    await open('');
    expect(mockEditor.css.at(-1)).toContain(`--bg: ${defaultTheme.palettes.light.bg};`);
  });
});

const metrics = { frame: { x: 0, y: 0, width: 390, height: 800 }, insets: { top: 40, left: 0, right: 0, bottom: 20 } };
const page = (props: Partial<Parameters<typeof NoteEditorView>[0]> = {}) => (
  <SafeAreaProvider initialMetrics={metrics}><NoteEditorView editor={editor} backLabel="Notes" onBack={() => {}} {...props} /></SafeAreaProvider>
);

describe('NoteEditorView', () => {
  it('names its way back, its delete button and its caption', async () => {
    const onBack = jest.fn(), onDelete = jest.fn();
    await render(page({ onBack, onDelete, deleteLabel: 'Delete seed list', caption: '4 May at 10:20' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Back to Notes' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Delete seed list' }));
    expect([onBack.mock.calls.length, onDelete.mock.calls.length]).toEqual([1, 1]);
    expect(screen.getByText('4 May at 10:20')).toBeTruthy();
  });

  it('has no delete button for a note with nothing to delete', async () => {
    await render(page());
    expect(screen.queryByRole('button', { name: 'Delete note' })).toBeNull();
  });

  it('shows Done and the three formats only while the note is being edited', async () => {
    const view = await render(page({ onDelete: () => {} }));
    expect(screen.getAllByRole('button').map((b) => b.props.accessibilityLabel)).toEqual(['Back to Notes', 'Delete note']);
    mockEditor.focused = true;
    await view.rerender(page({ onDelete: () => {} }));
    expect(screen.getAllByRole('button').map((b) => b.props.accessibilityLabel)).toEqual(['Back to Notes', 'Delete note', 'Done', 'Checklist', 'Bulleted list', 'Bold']);
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(mockEditor.blur).toHaveBeenCalled();
  });

  it('gives Delete and Done a 48 point tap area', async () => {
    mockEditor.focused = true;
    await render(page({ onDelete: () => {} }));
    for (const name of ['Delete note', 'Done']) expect(tapHeight(screen.getByRole('button', { name }))).toBeGreaterThanOrEqual(TOUCH);
  });
});

describe('NoteRow', () => {
  it('is one button that says its title, date and next line, and offers its long press by name', async () => {
    const onPress = jest.fn(), onLongPress = jest.fn();
    await render(<ListGroup><NoteRow title="Seeds to buy" date="Tuesday" preview="Two trays of basil" onPress={onPress} onLongPress={onLongPress} /></ListGroup>);
    const row = screen.getByRole('button', { name: 'Seeds to buy, Tuesday, Two trays of basil' });
    await fireEvent.press(row);
    await fireEvent(row, 'accessibilityAction', { nativeEvent: { actionName: 'Delete' } });
    expect([onPress.mock.calls.length, onLongPress.mock.calls.length]).toEqual([1, 1]);
  });
});

describe('a double tap on Done in a note', () => {
  const view = (onDelete: () => void) => <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 800 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}><NoteEditorView editor={editor} backLabel="Notes" onBack={() => {}} onDelete={onDelete} /></SafeAreaProvider>;
  const event = { nativeEvent: {}, persist: () => {}, stopPropagation: () => {} };
  /** A finger's tap, or with `touch` false an action from a screen reader, a switch or a keyboard. */
  const tap = (name: string, touch = true) => act(async () => {
    const { props } = screen.getByRole('button', { name });
    if (touch) props.onTouchEnd?.(event);
    props.onClick(event);
  });

  it('does not delete the note, whose button takes the place of Done, and a later tap does', async () => {
    const onDelete = jest.fn();
    mockEditor.focused = true;
    await render(view(onDelete));
    await tap('Done');
    await wait(505);
    await tap('Delete note');
    expect(onDelete).not.toHaveBeenCalled();
    await wait(100);
    await tap('Delete note');
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('holds nothing back from a screen reader, a switch or a keyboard', async () => {
    const onDelete = jest.fn();
    mockEditor.focused = true;
    await render(view(onDelete));
    await tap('Done', false);
    await tap('Delete note', false);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
