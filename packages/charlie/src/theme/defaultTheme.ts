import { swatches } from './swatches';
import { createTheme } from './theme';

/**
 * The theme used when no `ThemeProvider` is given, and in the docs. Its areas are named after their swatches, so it shows
 * every built-in shape on a colour that suits it. Apps give their own areas with `createTheme`.
 */
export const defaultTheme = createTheme({
  name: 'Soft Blocks',
  areas: {
    milk: { shape: 'drop', label: 'Milk', ...swatches.milk },
    lilac: { shape: 'moon', label: 'Lilac', ...swatches.lilac },
    marmalade: { shape: 'scallop', label: 'Marmalade', ...swatches.marmalade },
    pea: { shape: 'leaf', label: 'Pea', ...swatches.pea },
    apricot: { shape: 'capsule', label: 'Apricot', ...swatches.apricot },
    mint: { shape: 'pebble', label: 'Mint', ...swatches.mint },
    butter: { shape: 'arch', label: 'Butter', ...swatches.butter },
    heather: { shape: 'squircle', label: 'Heather', ...swatches.heather },
  },
});
