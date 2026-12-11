import { fireEvent, render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { PhotoGrid, PhotoTile } from '../components/photos';
import { areaLook, createTheme, defaultTheme, swatches, ThemeProvider } from '../theme';
import { styleOf, tapHeight, TOUCH } from './helpers';

const color = defaultTheme.palettes.light;
const photo = { uri: 'https://example.com/basil.jpg' };

describe('PhotoTile', () => {
  it('has its shape before the photo loads, with the caption under the photo and never over it', async () => {
    await render(<PhotoTile source={photo} title="Basil" subtitle="Sown 2 May" aspect={4 / 3} />);
    const frame = screen.getByTestId('photo-frame');
    expect(styleOf(frame)).toMatchObject({ width: '100%', aspectRatio: 4 / 3, borderRadius: 28, overflow: 'hidden', backgroundColor: color.fill });
    const image = screen.getByTestId('photo', { includeHiddenElements: true });
    expect(image.props.source).toEqual(photo);
    expect(image.props.accessible).toBe(false);
    expect(image.parent).toBe(frame);
    expect(screen.getByText('Basil').parent).not.toBe(frame);
    expect(screen.getByText('Basil').parent).toBe(screen.getByText('Sown 2 May').parent);
  });
  it('is square unless told otherwise', async () => {
    await render(<PhotoTile source={photo} title="Basil" />);
    expect(styleOf(screen.getByTestId('photo-frame'))).toMatchObject({ aspectRatio: 1 });
  });
  it('is a plain view read as its title and subtitle, and never a button, without a handler', async () => {
    await render(<PhotoTile source={photo} title="Basil" subtitle="Sown 2 May" />);
    expect(screen.queryByRole('button')).toBeNull();
    const tile = screen.getByLabelText('Basil, Sown 2 May');
    expect(tile.props.accessible).toBe(true);
    expect(tile.props.accessibilityState?.disabled).toBeFalsy();
  });
  it('is a button with a 48 point tap area when it opens something, read by its label when given one', async () => {
    const onPress = jest.fn();
    await render(<><PhotoTile source={photo} title="Basil" onPress={onPress} /><PhotoTile source={photo} title="Fern" label="Open Fern" onPress={() => {}} /></>);
    const tile = screen.getByRole('button', { name: 'Basil' });
    expect(tapHeight(tile)).toBeGreaterThanOrEqual(TOUCH);
    expect(screen.getByRole('button', { name: 'Open Fern' })).toBeTruthy();
    await fireEvent.press(tile);
    expect(onPress).toHaveBeenCalled();
  });
  it('with an area, waits on that area\'s block with its shape in the corner, in the deeper corner tone', async () => {
    await render(<PhotoTile source={photo} title="Basil" area="pea" />);
    expect(styleOf(screen.getByTestId('photo-frame'))).toMatchObject({ backgroundColor: color.pea });
    const mark = screen.getByTestId('mark-leaf', { includeHiddenElements: true });
    expect(mark.props.tintColor).toBe(areaLook(defaultTheme, 'light', 'pea').shape);
    expect(styleOf(mark)).toMatchObject({ width: 92 });
  });
  it('with no photo draws only the placeholder', async () => {
    await render(<><PhotoTile source={null} title="Fern" area="milk" /><PhotoTile source={null} title="Moss" /></>);
    expect(screen.queryByTestId('photo', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByTestId('mark-drop', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getAllByTestId('photo-frame').map((f) => styleOf(f).backgroundColor)).toEqual([color.milk, color.fill]);
  });
  it('the large size has a heading for its title and a larger corner shape', async () => {
    await render(<PhotoTile source={null} title="Greenhouse" area="pea" size="lg" />);
    expect(styleOf(screen.getByTestId('mark-leaf', { includeHiddenElements: true }))).toMatchObject({ width: 132 });
    expect(screen.getByText('Greenhouse')).toHaveStyle({ fontSize: defaultTheme.type.heading.fontSize });
  });
  it('takes its corner from the theme', async () => {
    const square = createTheme({ areas: { tea: { shape: 'leaf', ...swatches.sand } }, radius: { lg: 10 } });
    await render(<ThemeProvider theme={square}><PhotoTile source={photo} title="Basil" /></ThemeProvider>);
    expect(styleOf(screen.getByTestId('photo-frame'))).toMatchObject({ borderRadius: 10 });
  });
});

describe('PhotoGrid', () => {
  const tiles = ['Basil', 'Fern', 'Moss'].map((name) => <PhotoTile key={name} source={null} title={name} />);
  it('lays its tiles out two to a row, each the same width, and an odd last tile keeps its half', async () => {
    // Jest's own window has text at twice the usual size, so the usual size is set here.
    const usual = jest.spyOn(ReactNative.Dimensions, 'get').mockReturnValue({ width: 390, height: 844, scale: 3, fontScale: 1 });
    await render(<PhotoGrid>{tiles}</PhotoGrid>);
    usual.mockRestore();
    const rows = screen.getAllByTestId('photo-row');
    expect(rows).toHaveLength(2);
    expect(rows.map((row) => row.children.length)).toEqual([2, 2]);
    expect(styleOf(rows[0]!)).toMatchObject({ flexDirection: 'row', gap: 12 });
    expect(screen.getByLabelText('Basil').parent!.parent).toBe(rows[0]);
    expect(screen.getByLabelText('Moss').parent!.parent).toBe(rows[1]);
  });
  it('goes one to a row at very large text sizes', async () => {
    const big = jest.spyOn(ReactNative.Dimensions, 'get').mockReturnValue({ width: 390, height: 844, scale: 3, fontScale: 2 });
    await render(<PhotoGrid>{tiles}</PhotoGrid>);
    big.mockRestore();
    const rows = screen.getAllByTestId('photo-row');
    expect(rows.map((row) => row.children.length)).toEqual([1, 1, 1]);
  });
});
