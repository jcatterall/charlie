import { render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { Button, Card, Text } from '../components/primitives';
import { ToastBar } from '../components/toast';
import { createTheme, defaultTheme, defaultType, elevation, radius, swatches, textStyle, ThemeProvider, TYPE_VARIANTS } from '../theme';
import { styleOf } from './helpers';

// The toast's swipe imports the gesture library, whose worklets have no native runtime under jest.
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

const areas = { notes: { shape: 'pebble' as const, ...swatches.milk } };

/** A theme for an app whose look is not Soft Blocks: a serif heading face, the phone's own text face, other corners and shadows. */
const serif = createTheme({
  name: 'Serif',
  areas,
  brand: { fonts: { display: { '600': 'Serif_600SemiBold' }, text: 'system' } },
  type: { title: { weight: '600', fontSize: 30, lineHeight: 36 }, body: { fontSize: 18, lineHeight: 26 } },
  radius: { lg: 20, sheet: 30 },
  elevation: { card: { boxShadow: '0 1px 3px rgb(0 0 0 / 0.08)' }, float: { boxShadow: '0 8px 24px rgb(0 0 0 / 0.18)' } },
});

const withTheme = (children: ReactNode) => <ThemeProvider theme={serif} scheme="light">{children}</ThemeProvider>;

describe('the default theme keeps the Soft Blocks scale, corners and shadows', () => {
  it('has the same type, radii and elevation as the tokens', () => {
    expect(defaultTheme.type).toEqual(defaultType);
    expect(defaultTheme.radius).toEqual(radius);
    expect(defaultTheme.elevation).toEqual(elevation);
  });
  it('gives every variant the same style as before', () => {
    for (const v of TYPE_VARIANTS) expect(textStyle(v, undefined, defaultTheme.fonts, defaultTheme.type)).toEqual(textStyle(v));
  });
  it('keeps cards flat and only the toast casts a shadow', async () => {
    await render(<Card testID="card"><Text>x</Text></Card>);
    const card = styleOf(screen.getByTestId('card'));
    expect(card).toMatchObject({ borderRadius: 28, padding: 16, backgroundColor: defaultTheme.palettes.light.surface });
    expect(card).not.toHaveProperty('boxShadow');
    expect(card).not.toHaveProperty('shadowOpacity');
    await render(<ToastBar message="Saved" actions={[]} />);
    expect(styleOf(screen.getByText('Saved').parent!.parent!)).toMatchObject({ shadowColor: '#000000', shadowOpacity: 0.2, shadowRadius: 12, elevation: 8 });
  });
});

describe('createTheme({ type, radius, elevation })', () => {
  it('lays a step over the default, keeping the parts it leaves out', () => {
    expect(serif.type.body).toEqual({ ...defaultType.body, fontSize: 18, lineHeight: 26 });
    expect(serif.type.heading).toEqual(defaultType.heading);
    expect(serif.radius).toEqual({ ...radius, lg: 20, sheet: 30 });
    expect(serif.elevation.none).toEqual({});
  });
  it('draws Text from the theme\'s scale', async () => {
    await render(withTheme(<Text variant="title">Your notes</Text>));
    expect(styleOf(screen.getByText('Your notes'))).toMatchObject({ fontFamily: 'Serif_600SemiBold', fontSize: 30, lineHeight: 36 });
  });
  it('sets a weight on the phone\'s own face rather than naming a file', async () => {
    await render(withTheme(<Text variant="bodyStrong">Read the notes</Text>));
    const style = styleOf(screen.getByText('Read the notes'));
    expect(style).toMatchObject({ fontWeight: '600', fontSize: 17 });
    expect(style.fontFamily).toBeUndefined();
    expect(textStyle('body', '700', serif.fonts, serif.type)).toMatchObject({ fontWeight: '700', fontSize: 18 });
  });
  it('rounds and shadows a card with the theme\'s values', async () => {
    await render(withTheme(<Card testID="card"><Text>x</Text></Card>));
    expect(styleOf(screen.getByTestId('card'))).toMatchObject({ borderRadius: 20, boxShadow: '0 1px 3px rgb(0 0 0 / 0.08)' });
  });
  it('gives the toast the float step, in the palette\'s shadow colour', async () => {
    await render(withTheme(<ToastBar message="Saved" actions={[]} />));
    const bar = styleOf(screen.getByText('Saved').parent!.parent!);
    expect(bar).toMatchObject({ boxShadow: '0 8px 24px rgb(0 0 0 / 0.18)', shadowColor: '#000000', borderRadius: 20 });
  });
  it('rounds the other components from the theme too', async () => {
    const pill = createTheme({ areas, radius: { pill: 12 } });
    await render(<ThemeProvider theme={pill}><Button label="Save" onPress={() => {}} /></ThemeProvider>);
    expect(styleOf(screen.getByRole('button', { name: 'Save' }))).toMatchObject({ borderRadius: 12 });
  });
  it('says what is wrong with a step, a radius or a size', () => {
    expect(() => createTheme({ areas, type: { huge: { fontSize: 99 } } as never })).toThrow(/no variant "huge"/);
    expect(() => createTheme({ areas, radius: { round: 9 } as never })).toThrow(/no radius "round"/);
    expect(() => createTheme({ areas, type: { body: { fontSize: -1 } } })).toThrow(/type.body.fontSize must be a number of points/);
    expect(() => createTheme({ areas, radius: { lg: Number.NaN } })).toThrow(/radius.lg must be a number of points/);
  });
});

describe('Card options', () => {
  it('drops its padding, takes the fill tone and an outline when asked', async () => {
    await render(<Card testID="card" padded={false} tone="fill" outlined><Text>x</Text></Card>);
    const style = styleOf(screen.getByTestId('card'));
    expect(style).toMatchObject({ backgroundColor: defaultTheme.palettes.light.fill, borderWidth: 1, borderColor: defaultTheme.palettes.light.line });
    expect(style).not.toHaveProperty('padding');
  });
  it('stays flat with elevation="none" in a theme with card shadows', async () => {
    await render(withTheme(<Card testID="card" elevation="none"><Text>x</Text></Card>));
    expect(styleOf(screen.getByTestId('card'))).not.toHaveProperty('boxShadow');
  });
  it('passes view props and a ref through to its view', async () => {
    const ref = { current: null as unknown };
    const onLayout = jest.fn();
    await render(<Card testID="card" ref={ref as never} onLayout={onLayout} accessibilityLabel="Notes"><Text>x</Text></Card>);
    const card = screen.getByTestId('card');
    expect(card.props.accessibilityLabel).toBe('Notes');
    expect(card.props.onLayout).toBe(onLayout);
    expect(ref.current).not.toBeNull();
  });
  it('lets a style win over its own', async () => {
    await render(<Card testID="card" style={{ borderRadius: 4 }}><Text>x</Text></Card>);
    expect(styleOf(screen.getByTestId('card'))).toMatchObject({ borderRadius: 4 });
  });
});

