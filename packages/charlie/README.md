# charlie

**Soft Blocks**: a mobile-first, themeable, accessible design system for Expo and React Native apps.

Charlie gives your app soft coloured blocks, one shape for each kind of thing, two typefaces, pill buttons and a dim dark mode. You name your app's **areas** (the kinds of thing it tracks, such as watering and pruning in a gardening app), and every component picks up their colours and shapes. Every component follows WCAG 2.2 AA and both platforms' guidelines by default.

- **Docs**: https://jamescatterall.dev/charlie
- **For AI agents**: every docs page ships in `docs/`, and `npx charlie skill` installs a Claude skill that matches your version.

## Install

```bash
npm install @jcatterall/charlie react-native-sortables@^1.10
npx expo install react-native-reanimated react-native-worklets react-native-gesture-handler react-native-safe-area-context expo-symbols expo-font @expo-google-fonts/bricolage-grotesque @expo-google-fonts/figtree
```

This is version 0.4.0. It needs:

- **Expo SDK 58 or later.**
- **A `GestureHandlerRootView` at the app's root.**
- **`react-native-sortables`**, even if you never show a card grid. It draws the grid, and the main entry exports the grid, so install it in every app.

Upgrading from 0.2.1? See [Upgrading from 0.2.1 to 0.3.0](docs/migrating.md).

## Use

A theme with two areas, and a screen with one block that shows how many plants need water:

```tsx
import { Block, BlockTitle, createTheme, Screen, swatches, Text, ThemeProvider } from '@jcatterall/charlie';

export const theme = createTheme({
  areas: {
    water: { shape: 'drop', ...swatches.milk },
    prune: { shape: 'leaf', ...swatches.pea },
  },
});

declare module '@jcatterall/charlie' {
  interface Register { theme: typeof theme }
}

export function Today() {
  return (
    <ThemeProvider theme={theme}>
      <Screen tabs>
        <Block area="water" label="Watering" onPress={() => {}}>
          <BlockTitle area="water" title="Watering" />
          <Text variant="number">3</Text>
        </Block>
      </Screen>
    </ThemeProvider>
  );
}
```

The `declare module` block registers your theme, so TypeScript rejects an area that is not in it, such as `area="watr"`. Read [Getting started](docs/getting-started.md) for fonts, toasts, the lint config and the contrast test.

## What is in it

| | |
|---|---|
| Theming | `createTheme`, `ThemeProvider`, typed areas, 21 swatches, eight shapes and your own, and overrides for brand colour, type, corners and shadows |
| Components | Text with italic runs, layout, cards, blocks, buttons, chips, segmented controls, tiles, fields, search, steppers, switches, lists, disclosures, menu tiles, photos, screens, sheets, action sheets, toasts you can swipe away, notices, spinners, skeletons, empty states, figure cards, meters, split bars, bar charts, mini bars, range bars, timelines, avatars, week strips, and a card grid people arrange themselves |
| Behaviour | 48-point touch targets; text wraps and is never cut off; a still version of every animation under Reduce Motion; rows with no action read as one sentence; `Screen` handles the keyboard |
| Other entries | `@jcatterall/charlie/grid` (the card grid's rules as plain functions), `@jcatterall/charlie/widgets` (colours, shapes and fonts for home-screen widgets), `@jcatterall/charlie/fonts`, `@jcatterall/charlie/notes` (a note editor that saves as you type; needs `@10play/tentap-editor` and `react-native-webview`) |
| Design language | Guides to principles, wording, layout, colour, motion, feedback, data display, forms, empty states and accessibility, each with do and don't examples, plus whole-screen patterns |
| Checks | `checkThemeContrast`, `@jcatterall/charlie/eslint` |
| Tools | `npx charlie marks` (draws shape PNGs), `npx charlie skill` (installs the Claude skill) |

## Licence

MIT. The default typefaces, Bricolage Grotesque and Figtree, come from `@expo-google-fonts` under the SIL Open Font Licence.
