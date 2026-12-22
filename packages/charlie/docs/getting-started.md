# Getting started

Set up charlie in a new Expo app and build your first themed screen, in about 15 minutes.

Charlie is a design system for Expo apps. It gives every screen the same colours, type, shapes and components, in light and dark. Its components pass the accessibility checks without extra work.

## 1. Install

Charlie needs Expo SDK 58 or later.

```bash
npm install @jcatterall/charlie
```

Then install the native libraries charlie draws with. `npx expo install` picks the versions that match your SDK:

```bash
npx expo install react-native-reanimated react-native-worklets react-native-gesture-handler react-native-safe-area-context expo-symbols expo-font
npm install react-native-sortables@^1.10
```

Install `react-native-sortables` even if you never show a card grid. It draws the grid (`BlockGrid`), and charlie's main entry exports the grid, so the app fails to bundle without it. The package lists it as optional, but in practice it is required.

Only an app that imports the note editor (`@jcatterall/charlie/notes`) needs two more packages. See [Notes](components/notes.md).

To keep the default typefaces, install them too:

```bash
npx expo install @expo-google-fonts/bricolage-grotesque @expo-google-fonts/figtree
```

## 2. Make your theme

Every app gives charlie its own **areas**. An area is one kind of thing the app tracks or shows, such as watering in a gardening app. Each area has a block colour, a mark colour and a shape.

Start from the ready-made swatches. They already pass the contrast checks.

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

The `declare module` block types every `area` prop with your area names. `<Block area="water">` compiles, and a typo such as `<Block area="watr">` does not.

## 3. Wrap the app

Load the fonts before the first screen. Then give the theme to everything below it.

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

Keep `GestureHandlerRootView` at the root. Swiping a toast away, swiping a row to remove it and dragging grid cards all need it.

`ThemeProvider` follows the phone's light or dark setting. To force one, for example from a setting in your app, pass `scheme="light"` or `scheme="dark"`.

## 4. Build a screen

A screen only puts charlie components together. It never styles anything itself.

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

Tapping the block shows the toast "Basil watered" with an Undo button.

## 5. Turn on the checks

Add the lint rules. A screen that styles itself then fails the lint run:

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

Charlie ships modern JavaScript, so Jest must compile it. Add `@jcatterall/charlie` to the `transformIgnorePatterns` list from the [Expo testing guide](https://docs.expo.dev/develop/unit-testing/):

```json
"transformIgnorePatterns": [
  "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@jcatterall/charlie)"
]
```

Charlie loads `react-native-gesture-handler` and Reanimated as soon as it is imported. So a test that imports charlie needs their test setup too:

1. List gesture handler's setup file in `setupFiles`.
2. Mock the worklets library in your own setup file.

```json
"setupFiles": ["./node_modules/react-native-gesture-handler/jestSetup.js", "./jest.setup.js"]
```

```js
// jest.setup.js
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
```

Without the mock, every test that imports charlie fails on import. Charlie's own tests use Reanimated's resolver instead (`"resolver": "react-native-reanimated/jest/resolver"`), which also works.

## 6. Give Claude the design rules

```bash
npx charlie skill
```

This copies charlie's design rules into `.claude/skills/charlie-design/`, matched to the version you installed. Run it again after each upgrade. See [AI agents](ai-agents.md).

## Next

- [Theming](theming.md): your own neutrals, accent and typefaces.
- [Areas and shapes](areas-and-shapes.md): adding an area, drawing your own shape.
- [Principles](principles.md): the rules every screen follows.
