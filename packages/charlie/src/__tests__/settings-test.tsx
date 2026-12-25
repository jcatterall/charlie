import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { SettingRow } from '../components/lists';
import { AutoSaveField, Hint, Segmented, Text } from '../components/primitives';
import { defaultTheme } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

const color = defaultTheme.palettes.light;

/** The phone's text size. React Native's test setup starts it at 2, past where a segmented control stacks. */
function textScale(fontScale: number) {
  const window = ReactNative.Dimensions.get('window');
  ReactNative.Dimensions.set({ window: { ...window, fontScale }, screen: { ...window, fontScale } });
}

describe('Hint', () => {
  it('is the quiet secondary line, the same as muted secondary text, and is read as plain text', async () => {
    await render(<><Hint>Changes are kept on this phone.</Hint><Text variant="secondary" tone="muted">Plain</Text></>);
    const hint = screen.getByText('Changes are kept on this phone.');
    expect(styleOf(hint)).toEqual(styleOf(screen.getByText('Plain')));
    expect(styleOf(hint)).toMatchObject({ color: color.muted });
    expect(hint.props.accessibilityRole).toBeUndefined();
  });
});

describe('SettingRow', () => {
  beforeEach(() => textScale(1));
  afterAll(() => textScale(2));
  it('puts the name on the left and the control on the right, each half the width', async () => {
    await render(<SettingRow label="Milk"><Segmented options={[['ml', 'ml'], ['oz', 'oz']]} value="ml" onChange={() => {}} /></SettingRow>);
    const name = screen.getByText('Milk');
    expect(styleOf(name)).toMatchObject({ color: color.muted });
    const halves = (name.parent!.parent!.children as { props: { style?: unknown } }[]).map((c) => styleOf(c as never));
    expect(halves).toEqual([{ flex: 1 }, { flex: 1 }]);
  });
  it('leaves the control its own name, role and 48 point tap area, and its changes', async () => {
    const onChange = jest.fn();
    await render(<SettingRow label="Milk"><Segmented options={[['ml', 'ml'], ['oz', 'oz']]} value="ml" onChange={onChange} /></SettingRow>);
    const oz = screen.getByRole('tab', { name: 'oz' });
    expect(tapHeight(oz)).toBe(TOUCH);
    await fireEvent.press(oz);
    expect(onChange).toHaveBeenCalledWith('oz');
  });
});

describe('AutoSaveField', () => {
  const field = () => screen.getByLabelText('Name');

  it('is a titled field named aloud by its title, that saves the trimmed words when the cursor leaves it', async () => {
    const onSave = jest.fn();
    await render(<AutoSaveField initial="Sam" title="Name" kind="name" onSave={onSave} />);
    expect(screen.getByText('Name')).toBeTruthy();
    expect(field().props.autoComplete).toBe('given-name');
    await fireEvent.changeText(field(), '  Alex ');
    expect(onSave).not.toHaveBeenCalled();
    await fireEvent(field(), 'blur');
    expect(onSave).toHaveBeenCalledWith('Alex');
  });

  it('saves as the app is left, but not a box emptied for new words', async () => {
    const listen = jest.mocked(ReactNative.AppState.addEventListener);
    listen.mockClear();
    const onSave = jest.fn();
    await render(<AutoSaveField initial="Sam" title="Name" required onSave={onSave} />);
    const leave = () => act(async () => listen.mock.calls.forEach(([, heard]) => (heard as (s: string) => void)('background')));
    await fireEvent.changeText(field(), '');
    await leave();
    expect(field().props.value).toBe('');
    await fireEvent.changeText(field(), 'Alex');
    await leave();
    expect(onSave.mock.calls).toEqual([['Alex']]);
  });

  it('saves nothing when the words are the same as last saved', async () => {
    const onSave = jest.fn();
    await render(<AutoSaveField initial="Sam" title="Name" onSave={onSave} />);
    await fireEvent(field(), 'blur');
    await fireEvent.changeText(field(), 'Sam ');
    await fireEvent(field(), 'blur');
    expect(onSave).not.toHaveBeenCalled();
    await fireEvent.changeText(field(), 'Alex');
    await fireEvent(field(), 'blur');
    await fireEvent(field(), 'blur');
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('saves when it goes away with the keyboard still open', async () => {
    const onSave = jest.fn();
    const view = await render(<AutoSaveField initial="" title="Name" onSave={onSave} />);
    await fireEvent.changeText(field(), 'Alex');
    await view.unmount();
    expect(onSave).toHaveBeenCalledWith('Alex');
  });

  it('sends the words again the next time it is left after a save that failed', async () => {
    const onSave = jest.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined);
    await render(<AutoSaveField initial="Sam" title="Name" onSave={onSave} />);
    await fireEvent.changeText(field(), 'Alex');
    await act(async () => { fireEvent(field(), 'blur'); });
    await act(async () => { fireEvent(field(), 'blur'); });
    expect(onSave.mock.calls).toEqual([['Alex'], ['Alex']]);
    await act(async () => { fireEvent(field(), 'blur'); });
    expect(onSave).toHaveBeenCalledTimes(2);
  });

  it('uses the latest onSave, not the one it was first drawn with', async () => {
    const first = jest.fn();
    const second = jest.fn();
    const view = await render(<AutoSaveField initial="" title="Name" onSave={first} />);
    await view.rerender(<AutoSaveField initial="" title="Name" onSave={second} />);
    await fireEvent.changeText(field(), 'Alex');
    await fireEvent(field(), 'blur');
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('Alex');
  });

  it('shows a new saved value, unless something else has been typed', async () => {
    const onSave = jest.fn();
    const view = await render(<AutoSaveField initial="Sam" title="Name" onSave={onSave} />);
    await view.rerender(<AutoSaveField initial="Samuel" title="Name" onSave={onSave} />);
    expect(field().props.value).toBe('Samuel');
    await fireEvent(field(), 'blur');
    expect(onSave).not.toHaveBeenCalled();
    await fireEvent.changeText(field(), 'Alex');
    await view.rerender(<AutoSaveField initial="Sam Green" title="Name" onSave={onSave} />);
    expect(field().props.value).toBe('Alex');
    await fireEvent(field(), 'blur');
    expect(onSave.mock.calls).toEqual([['Alex']]);
  });

  it('goes back to the words last saved when a required one is left empty, and saves nothing', async () => {
    const onSave = jest.fn();
    await render(<AutoSaveField initial="Sam" title="Name" required onSave={onSave} />);
    await fireEvent.changeText(field(), '  ');
    await fireEvent(field(), 'blur');
    expect(field().props.value).toBe('Sam');
    expect(onSave).not.toHaveBeenCalled();
  });
});
