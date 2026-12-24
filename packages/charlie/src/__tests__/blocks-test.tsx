import { fireEvent, render, screen } from '@testing-library/react-native';

import { Block, BlockTitle, spokenActions } from '../components/Block';
import { EmptyState } from '../components/EmptyState';
import { Mark, MarkBadge, shapeImage } from '../components/Mark';
import { Text } from '../components/primitives';
import { areaLook, createTheme, defaultTheme, swatches, ThemeProvider } from '../theme';
import { styleOf } from './helpers';

const color = defaultTheme.palettes.light;

describe('Mark', () => {
  it('draws an area\'s shape in the colour that reads on its block, and is hidden from a screen reader', async () => {
    await render(<Mark area="marmalade" />);
    const mark = screen.getByTestId('mark-scallop');
    expect(mark.props.tintColor).toBe(color.marmaladeMark);
    expect(mark.props.accessible).toBe(false);
  });
  it('takes another shape, colour, size and turn', async () => {
    await render(<Mark shape="capsule" tint="#3C6FD1" size={30} turn={20} />);
    const mark = screen.getByTestId('mark-capsule');
    expect(mark.props.tintColor).toBe('#3C6FD1');
    expect(styleOf(mark)).toMatchObject({ width: 30, height: 30, transform: [{ rotate: '20deg' }] });
  });
  it('draws an app\'s own PNG shape', async () => {
    const kettle = createTheme({ areas: { tea: { shape: 4242, ...swatches.sand } } });
    await render(<ThemeProvider theme={kettle}><Mark area={'tea' as never} /></ThemeProvider>);
    expect(screen.getByTestId('mark-custom').props.source).toBe(4242);
  });
  it('draws a shape the theme names, by that name', async () => {
    const kettle = createTheme({ shapes: { kettle: 4242 }, areas: { tea: { shape: 'kettle', ...swatches.sand } } });
    await render(<ThemeProvider theme={kettle}><Mark area={'tea' as never} /><Mark shape={'kettle' as never} /></ThemeProvider>);
    const marks = screen.getAllByTestId('mark-kettle');
    expect(marks.map((m) => m.props.source)).toEqual([4242, 4242]);
  });
  it('draws a pebble and warns for a shape it does not know, rather than crashing', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    await render(<Mark shape={'kettle' as never} />);
    expect(screen.getByTestId('mark-kettle').props.source).toBe(shapeImage('pebble'));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no shape "kettle"'));
    warn.mockRestore();
  });
  it('refuses a shape name the theme does not have', () => {
    expect(() => createTheme({ areas: { tea: { shape: 'kettle' as never, ...swatches.sand } } })).toThrow('neither built in nor in the theme');
  });
  it('lets a theme\'s own shape replace a built-in one of the same name', async () => {
    const own = createTheme({ shapes: { leaf: 777 }, areas: { tea: { shape: 'leaf', ...swatches.sand } } });
    await render(<ThemeProvider theme={own}><Mark area={'tea' as never} /><Mark shape="leaf" /></ThemeProvider>);
    expect(screen.getAllByTestId('mark-leaf').map((m) => m.props.source)).toEqual([777, 777]);
  });
  it('a badge is the shape on a small square of its block colour', async () => {
    await render(<MarkBadge area="lilac" size={44} />);
    expect(styleOf(screen.getByTestId('badge-lilac'))).toMatchObject({ width: 44, height: 44, backgroundColor: color.lilac });
    expect(screen.getByTestId('mark-moon').props.tintColor).toBe(color.lilacMark);
  });
  it('gives every default area a different shape, so no two are told apart by colour alone', () => {
    const shapes = defaultTheme.areaNames.map((a) => defaultTheme.areas[a].shape);
    expect(new Set(shapes).size).toBe(shapes.length);
  });
});

describe('Mark dot', () => {
  it('is a plain dot for a thing with no picture, in the colour given, and a block with one has nothing in its corner', async () => {
    await render(<Mark shape="dot" tint="#00AA88" size={20} />);
    const dot = screen.getByTestId('mark-dot');
    expect(styleOf(dot)).toMatchObject({ width: 20, height: 20 });
    expect(styleOf(dot.children[0] as never)).toMatchObject({ width: 12, height: 12, borderRadius: 6, backgroundColor: '#00AA88' });
    await render(<Block area="milk" shape="dot">{null}</Block>);
    expect(screen.queryByTestId('mark-dot')).toBeNull();
    expect(screen.queryByTestId('mark-pebble')).toBeNull();
    await render(<MarkBadge area="milk" shape="dot" />);
    expect(screen.getByTestId('mark-dot')).toBeTruthy();
  });
});

describe('Block', () => {
  it('is a button in its area\'s colour with the shape large in its corner, in the deeper corner tone', async () => {
    const onPress = jest.fn();
    await render(<Block area="milk" onPress={onPress} label="Milk" hint="Opens milk"><BlockTitle area="milk" title="Milk" /></Block>);
    const block = screen.getByRole('button', { name: 'Milk' });
    expect(styleOf(block)).toMatchObject({ backgroundColor: color.milk, overflow: 'hidden', borderRadius: 28 });
    const marks = screen.getAllByTestId('mark-drop');
    expect(marks).toHaveLength(2);
    expect(marks[0]!.props.tintColor).toBe(areaLook(defaultTheme, 'light', 'milk').shape);
    await fireEvent.press(block);
    expect(onPress).toHaveBeenCalled();
  });
  it('is not a button without a handler, can leave the corner shape out, and uses the soft block', async () => {
    await render(<Block area="lilac" soft corner={false}><Text>Strip</Text></Block>);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByTestId('mark-moon')).toBeNull();
    expect(styleOf(screen.getByText('Strip').parent!)).toMatchObject({ backgroundColor: swatches.lilac.light.soft });
  });
  it('without a handler is never marked disabled, so a screen reader does not call it dimmed', async () => {
    await render(<Block area="lilac"><Text>Strip</Text></Block>);
    const block = screen.getByText('Strip').parent!;
    expect(block.props.accessibilityState?.disabled).toBeFalsy();
    expect(block.props['aria-disabled']).toBeFalsy();
    expect(block.props.onClick).toBeUndefined();
  });
  it('without a handler is still read as one item by its label, which can say more than the screen shows', async () => {
    await render(<Block area="lilac" label="Steps today: 4,200, Goal 6,000" hint="Today so far"><Text>4,200</Text></Block>);
    const block = screen.getByLabelText('Steps today: 4,200, Goal 6,000');
    expect(block.props.accessible).toBe(true);
    expect(block.props.accessibilityHint).toBe('Today so far');
    expect(block.props.accessibilityState?.disabled).toBeFalsy();
  });
  it('offers its actions to a screen reader, for a button inside it or its long press', async () => {
    const start = jest.fn();
    const edit = jest.fn();
    await render(<Block area="milk" onPress={() => {}} label="Feeds, 3" actions={[{ label: 'Start timer', onPress: start }, false, { label: 'Edit cards', onPress: edit }]}><Text>3</Text></Block>);
    const block = screen.getByRole('button', { name: 'Feeds, 3' });
    expect(block.props.accessibilityActions).toEqual([{ name: 'Start timer', label: 'Start timer' }, { name: 'Edit cards', label: 'Edit cards' }]);
    await fireEvent(block, 'accessibilityAction', { nativeEvent: { actionName: 'Edit cards' } });
    expect(edit).toHaveBeenCalled();
    expect(start).not.toHaveBeenCalled();
    await render(<Block area="milk" label="Sleep, 2h" actions={[{ label: 'Edit cards', onPress: edit }]}><Text>2h</Text></Block>);
    expect(screen.getByLabelText('Sleep, 2h').props.accessibilityActions).toHaveLength(1);
  });
  it('an outline marks a state, so it is not shown by colour alone', async () => {
    await render(<Block area="pea" outlined><Text>Running</Text></Block>);
    expect(styleOf(screen.getByText('Running').parent!)).toMatchObject({ borderColor: color.ink });
  });
  it('is the same size with an outline and without, and without one its corner shape reaches the edge', async () => {
    type Look = { borderWidth?: number; paddingVertical: number; paddingHorizontal: number };
    const inside = (text: string) => {
      const { borderWidth = 0, paddingVertical, paddingHorizontal } = styleOf(screen.getByText(text).parent!) as Look;
      return { borderWidth, vertical: borderWidth + paddingVertical, horizontal: borderWidth + paddingHorizontal };
    };
    await render(<><Block area="pea" outlined><Text>Running</Text></Block><Block area="pea"><Text>Resting</Text></Block></>);
    expect(inside('Running')).toEqual({ borderWidth: 2, vertical: 14, horizontal: 18 });
    expect(inside('Resting')).toEqual({ borderWidth: 0, vertical: 14, horizontal: 18 });
  });
  it('secondary text inside a block takes the colour made for blocks', async () => {
    await render(<><Block area="milk"><Text tone="muted">Inside</Text></Block><Text tone="muted">Outside</Text></>);
    expect(screen.getByText('Inside')).toHaveStyle({ color: color.onBlockMuted });
    expect(screen.getByText('Outside')).toHaveStyle({ color: color.muted });
  });
});

describe('EmptyState', () => {
  it('says what is missing with a short line, and its button adds the thing', async () => {
    const onPress = jest.fn();
    await render(<EmptyState art="round" area="apricot" title="No routines yet" line="Anything that comes round again." action={{ label: 'Add routine', onPress }} />);
    expect(screen.getByRole('header', { name: 'No routines yet' })).toBeTruthy();
    expect(styleOf(screen.getByTestId('empty-round', { includeHiddenElements: true }))).toMatchObject({ backgroundColor: color.apricot });
    await fireEvent.press(screen.getByRole('button', { name: 'Add routine' }));
    expect(onPress).toHaveBeenCalled();
  });
  it('has no button when there is nothing to do, and hides its drawing from a screen reader', async () => {
    await render(<EmptyState art="trend" area="lilac" title="Not enough yet to compare" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByTestId('empty-trend', { includeHiddenElements: true }).props.importantForAccessibility).toBe('no-hide-descendants');
    expect(screen.getAllByTestId('empty-bar-drawn', { includeHiddenElements: true })).toHaveLength(2);
  });
  it.each(['day', 'trend', 'round', 'month', 'sheets', 'wait', 'move', 'play'] as const)('draws the %s picture on the area it is given', async (art) => {
    await render(<EmptyState art={art} area="pea" title="Nothing here" />);
    expect(styleOf(screen.getByTestId(`empty-${art}`, { includeHiddenElements: true }))).toMatchObject({ backgroundColor: color.pea });
  });
  it('draws the theme\'s own shapes in the day and move pictures', async () => {
    await render(<EmptyState art="day" area="milk" title="Nothing today" />);
    for (const shape of ['drop', 'moon', 'scallop']) expect(screen.getByTestId(`mark-${shape}`, { includeHiddenElements: true })).toBeTruthy();
  });
  it('draws the shapes it is given in the play picture, the middle one large and in ink', async () => {
    await render(<EmptyState art="play" area="milk" shapes={['capsule', 'leaf', 'arch']} title="No activities yet" />);
    const big = screen.getByTestId('mark-leaf', { includeHiddenElements: true });
    expect(styleOf(big)).toMatchObject({ width: 86 });
    expect(big.props.tintColor).toBe(color.ink);
    for (const shape of ['capsule', 'arch']) expect(screen.getByTestId(`mark-${shape}`, { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByTestId('mark-drop', { includeHiddenElements: true })).toBeNull();
  });
  it('draws a picture of the app\'s own in place of any other, on the same panel, and hides it from a screen reader', async () => {
    const hidden = { includeHiddenElements: true };
    const view = await render(<EmptyState art="round" area="apricot" title="No routines yet" />);
    const usual = styleOf(screen.getByTestId('empty-round', hidden));
    await view.rerender(<EmptyState art="round" picture={<Text>drawn by hand</Text>} area="apricot" title="No routines yet" />);
    const panel = screen.getByTestId('empty-picture', hidden);
    expect(styleOf(panel)).toEqual(usual);
    expect(usual).toMatchObject({ height: 132, backgroundColor: color.apricot });
    expect(panel.props['aria-hidden']).toBe(true); // all that the web goes by
    expect(panel).toContainElement(screen.getByText('drawn by hand', hidden));
    expect(screen.queryByText('drawn by hand')).toBeNull();
    expect(screen.queryByTestId('mark-capsule', hidden)).toBeNull();
    expect(screen.getByRole('header', { name: 'No routines yet' })).toBeTruthy();
    await view.rerender(<EmptyState art="round" picture={null} area="apricot" title="No routines yet" />);
    expect(screen.getByTestId('empty-round', hidden)).toBeTruthy();
  });
  it('draws an area\'s own shape three times when given only the area', async () => {
    await render(<EmptyState area="pea" title="No pea entries" />);
    expect(screen.getAllByTestId('mark-leaf', { includeHiddenElements: true })).toHaveLength(3);
  });
});

// Android keeps the last actions it was given until it is given others, so a row now done still offered Done.
it('spokenActions with none left says there are none', () => {
  expect(spokenActions([null, false]).accessibilityActions).toEqual([]);
});
