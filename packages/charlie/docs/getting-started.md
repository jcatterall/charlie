# Getting started

Charlie is a design system for Expo apps. It gives you one set of colours, type, shapes and components, so every screen looks and behaves the same, in light and dark, and passes the accessibility checks by default.

This page takes a new Expo app from nothing to its first themed screen in about 15 minutes.

## 1. Install

Charlie needs Expo SDK 58 or later.

```bash
npm install @jcatterall/charlie
```

Then install the native libraries it draws with. `npx expo install` picks the versions that match your SDK:

```bash
npx expo install react-native-reanimated react-native-worklets react-native-gesture-handler react-native-safe-area-context expo-symbols expo-font
npm install react-native-sortables@^1.10
```

`react-native-sortables` draws the card grid (`BlockGrid`). It is listed as optional, but the package's main entry exports the grid, so an app without it fails to bundle even if it never shows a grid.

The note editor (`@jcatterall/charlie/notes`) needs two more packages, and only an app that imports it does: see [Notes](components/notes.md).

If you keep the default typefaces, install them too:

```bash
npx expo install @expo-google-fonts/bricolage-grotesque @expo-google-fonts/figtree
```

## 2. Make your theme

Every app gives charlie its own **areas**: the kinds of thing it tracks or shows. Each area has a block colour, a mark colour and a shape. Start from the ready-made swatches, which already pass the contrast checks.

```tsx
// src/theme.ts
import { createTheme, swatches } from '@jcatterall/charlie';

export const theme = createTheme({
  name: 'Gardening',
  areas: {
    water: { shape: 'drop', label: 'Watering', ...swatches.milk },
    prune: { shape: 'leaf', label: 'Pruning', ...swatches.pea },
    sow: { shape: 'pebble', label: 'Sowing', ...swatches.marmalade },
  },
});

declare module '@jcatterall/charlie' {
  interface Register {
    theme: typeof theme;
  }
}
```

The `declare module` block makes every `area` prop typed with your names, so `<Block area="water">` compiles and `<Block area="typo">` does not.

## 3. Wrap the app

Load the fonts before the first screen, then give the theme to everything below it.

```tsx
// src/app/_layout.tsx
import { ThemeProvider, ToastProvider } from '@jcatterall/charlie';
import { fontFiles } from '@jcatterall/charlie/fonts';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { theme } from '../theme';

export default function Layout() {
  const [loaded] = useFonts(fontFiles);
  if (!loaded) return null;
  return (
    <GestureHandlerRootView>
      <SafeAreaProvider>
        <ThemeProvider theme={theme}>
          <ToastProvider>
            <Stack screenOptions={{ headerShown: false }} />
          </ToastProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

`GestureHandlerRootView` must stay at the root: a toast's swipe, a row's swipe to remove and the card grid all need it.

`ThemeProvider` follows the phone's light or dark setting. Pass `scheme="light"` or `scheme="dark"` to force one, for example from a setting.

## 4. Build a screen

Screens only compose charlie components. They never style anything themselves.

```tsx
// src/app/index.tsx
import { Block, BlockTitle, Header, Screen, Text, useToast } from '@jcatterall/charlie';

export default function Today() {
  const toast = useToast();
  return (
    <Screen tabs>
      <Header title="Today" />
      <Block area="water" label="Water the basil" onPress={() => toast({ message: 'Basil watered', area: 'water', undo: () => {} })}>
        <BlockTitle area="water" title="Watering" />
        <Text variant="number">2</Text>
        <Text tone="muted">Due today</Text>
      </Block>
    </Screen>
  );
}
```

## 5. Turn on the checks

Add the lint rules, so a screen that styles itself fails the build:

```js
// eslint.config.js
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const charlie = require('@jcatterall/charlie/eslint');

module.exports = defineConfig([expoConfig, charlie.screens({ files: ['src/app/**/*.tsx'] })]);
```

Add a contrast test for your own areas:

```ts
// src/__tests__/theme-test.ts
import { checkThemeContrast } from '@jcatterall/charlie';
import { theme } from '../theme';

test('every colour pair in the theme reads, in light and dark', () => {
  expect(checkThemeContrast(theme)).toEqual([]);
});
```

Charlie ships modern JavaScript, so tell Jest to compile it. Add `@jcatterall/charlie` to the `transformIgnorePatterns` list from the [Expo testing guide](https://docs.expo.dev/develop/unit-testing/):

```json
"transformIgnorePatterns": [
  "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@jcatterall/charlie)"
]
```

Charlie loads `react-native-gesture-handler` and Reanimated as soon as it is imported, so a test that imports it needs their test setup too. List gesture handler's setup file in `setupFiles`, and mock the worklets library in your own setup file:

```json
"setupFiles": ["./node_modules/react-native-gesture-handler/jestSetup.js", "./jest.setup.js"]
```

```js
// jest.setup.js
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
```

Without the mock, every test that imports charlie fails on import. Charlie's own tests use Reanimated's resolver instead (`"resolver": "react-native-reanimated/jest/resolver"`), which also works.

## 6. Teach Claude the rules

```bash
npx charlie skill
```

This copies the design rules into `.claude/skills/charlie-design/`, matched to the version you installed. Run it again after each upgrade. See [AI agents](ai-agents.md).

## Next

- [Theming](theming.md): your own neutrals, accent and typefaces.
- [Areas and shapes](areas-and-shapes.md): adding an area, drawing a shape.
- [Principles](principles.md): the rules every screen follows.
