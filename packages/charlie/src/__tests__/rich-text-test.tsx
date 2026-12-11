import { render, screen } from '@testing-library/react-native';

import { Header } from '../components/layout';
import { GroupRow, ListRow } from '../components/lists';
import { PhotoTile } from '../components/photos';
import { plainText, Text, type RichText } from '../components/primitives';
import { createTheme, defaultFonts, italicStyle, swatches, ThemeProvider } from '../theme';
import { styleOf } from './helpers';

const rosa: RichText = [{ text: 'Rosa', italic: true }, { text: " 'Compassion'" }];

/** The spans inside a line, as rendered: each nested host text with its style. */
function spans(line: { children: unknown[] }) {
  return line.children.filter((c): c is { type: unknown; props: { style?: unknown; children: string } } => typeof c === 'object' && c !== null && (c as { type: unknown }).type === 'Text');
}

describe('RichText', () => {
  it('joins the runs into plain words', () => {
    expect(plainText(rosa)).toBe("Rosa 'Compassion'");
    expect(plainText('Basil')).toBe('Basil');
  });

  it('sets an italic run in the italic file for the line weight, and leaves the rest upright', async () => {
    await render(<Text variant="secondary" tone="muted" numberOfLines={2}>{rosa}</Text>);
    const line = screen.getByText("Rosa 'Compassion'");
    expect(line.props.numberOfLines).toBe(2);
    expect(styleOf(line)).toMatchObject({ fontFamily: 'Figtree_500Medium' });
    const italic = spans(line as never);
    expect(italic).toHaveLength(1);
    expect(italic[0]?.props.children).toBe('Rosa');
    expect(styleOf(italic[0] as never)).toEqual({ fontFamily: 'Figtree_500Medium_Italic' });
    expect(line.children).toContain(" 'Compassion'");
  });

  it('follows a weight given to the line', async () => {
    await render(<Text weight="700">{rosa}</Text>);
    expect(styleOf(spans(screen.getByText("Rosa 'Compassion'") as never)[0] as never)).toEqual({ fontFamily: 'Figtree_700Bold_Italic' });
  });

  it('slants the upright face when the theme has no italic file, and in the display face', async () => {
    const theme = createTheme({ areas: { tea: { shape: 'leaf', ...swatches.sand } }, brand: { fonts: { ...defaultFonts, italic: undefined } } });
    await render(<ThemeProvider theme={theme}><Text>{rosa}</Text></ThemeProvider>);
    expect(styleOf(spans(screen.getByText("Rosa 'Compassion'") as never)[0] as never)).toEqual({ fontStyle: 'italic' });
    expect(italicStyle('title')).toEqual({ fontStyle: 'italic' });
    expect(italicStyle('body', undefined, { display: 'system', text: 'system', italic: 'system' })).toEqual({ fontStyle: 'italic' });
  });

  it('leaves a string, and ordinary children, exactly as before', async () => {
    await render(<Text>Basil</Text>);
    const line = screen.getByText('Basil');
    expect(line.children).toEqual(['Basil']);
    await render(<Text>Sown <Text weight="700">2 May</Text></Text>);
    expect(styleOf(screen.getByText('2 May'))).toMatchObject({ fontFamily: 'Figtree_700Bold' });
  });
});

describe('RichText in components', () => {
  it('GroupRow sets a botanical title and subtitle in italic and is read as the plain words', async () => {
    await render(<GroupRow title={rosa} subtitle={[{ text: 'Rosa', italic: true }, { text: ' (climber)' }]} onPress={() => {}} />);
    // Read as one sentence, title then detail, as every GroupRow is.
    expect(screen.getByRole('button', { name: "Rosa 'Compassion', Rosa (climber)" })).toBeTruthy();
    expect(spans(screen.getByText("Rosa 'Compassion'") as never)).toHaveLength(1);
    expect(styleOf(spans(screen.getByText('Rosa (climber)') as never)[0] as never)).toEqual({ fontFamily: 'Figtree_500Medium_Italic' });
  });

  it('GroupRow with strings is unchanged', async () => {
    await render(<GroupRow title="Basil" subtitle="Herb" onPress={() => {}} />);
    expect(screen.getByRole('button', { name: 'Basil, Herb' })).toBeTruthy();
    expect(screen.getByText('Herb').children).toEqual(['Herb']);
  });

  it('PhotoTile reads a botanical title and subtitle as plain words', async () => {
    await render(<PhotoTile source={null} title="Climbing rose 'Compassion'" subtitle={rosa} />);
    expect(screen.getByLabelText("Climbing rose 'Compassion', Rosa 'Compassion'")).toBeTruthy();
    expect(spans(screen.getByText("Rosa 'Compassion'") as never)).toHaveLength(1);
  });

  it('Header and ListRow take runs', async () => {
    await render(<Header title="Climbing rose 'Compassion'" subtitle={rosa} />);
    expect(spans(screen.getByText("Rosa 'Compassion'") as never)).toHaveLength(1);
    await render(<ListRow label={rosa} value="Climber" />);
    expect(spans(screen.getByText("Rosa 'Compassion'") as never)).toHaveLength(1);
  });
});
