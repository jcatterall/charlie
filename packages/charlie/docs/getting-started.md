# Getting started

Three pastes put your first themed screen in an Expo app: install, name your things, build a screen.

Charlie is a design system for Expo apps. It gives every screen the same colours, type, shapes and components, in light and dark.

You need an app on Expo SDK 58 or later that uses Expo Router, with its screens in `src/app`.

## 1. Install

```bash
npx expo install react-native-reanimated react-native-worklets
npx expo install react-native-gesture-handler expo-symbols
npx expo install react-native-safe-area-context expo-font
npx expo install @expo-google-fonts/bricolage-grotesque
npx expo install @expo-google-fonts/figtree
npm install @jcatterall/charlie react-native-sortables@^1.10
```

`npx expo install` picks the versions that match your SDK.

## 2. Name your things

An **area** is one kind of thing your app tracks or shows, such as watering in a gardening app. Each area has a block colour, a mark colour and a shape. The ready-made swatches already pass the contrast checks.

```tsx
// src/app/_layout.tsx
import {
  createTheme, swatches, ThemeProvider, ToastProvider,
} from '@jcatterall/charlie';
import { fontFiles } from '@jcatterall/charlie/fonts';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import {
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const theme = createTheme({
  name: 'Gardening',
  areas: {
    water: { shape: 'drop', label: 'Watering', ...swatches.milk },
    prune: { shape: 'leaf', label: 'Pruning', ...swatches.pea },
    sow: {
      shape: 'pebble', label: 'Sowing', ...swatches.marmalade,
    },
  },
});

declare module '@jcatterall/charlie' {
  interface Register {
    theme: typeof theme;
  }
}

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

The `declare module` block types every `area` prop with your area names. `<Block area="water">` compiles, and a typo such as `<Block area="watr">` does not.

## 3. Build a screen

A screen only puts charlie components together. It never styles anything itself.

```tsx
// src/app/index.tsx
import {
  Block, BlockTitle, Header, Screen, Text, useToast,
} from '@jcatterall/charlie';

export default function Today() {
  const toast = useToast();
  const water = () =>
    toast({
      message: 'Basil watered', area: 'water', undo: () => {},
    });
  return (
    <Screen tabs>
      <Header title="Today" />
      <Block area="water" label="Water the basil" onPress={water}>
        <BlockTitle area="water" title="Watering" />
        <Text variant="number">2</Text>
        <Text tone="muted">Due today</Text>
      </Block>
    </Screen>
  );
}
```

Start the app and tap the block. A toast says "Basil watered", with an Undo button.

## Later

Your screen works without any of this. Come back when you need it.

### Keep the theme in its own file

Once a test or a second file needs the theme, move it out of the layout:

```tsx
// src/theme.ts
import { createTheme, swatches } from '@jcatterall/charlie';

export const theme = createTheme({
  name: 'Gardening',
  areas: {
    water: { shape: 'drop', label: 'Watering', ...swatches.milk },
    prune: { shape: 'leaf', label: 'Pruning', ...swatches.pea },
    sow: {
      shape: 'pebble', label: 'Sowing', ...swatches.marmalade,
    },
  },
});

declare module '@jcatterall/charlie' {
  interface Register {
    theme: typeof theme;
  }
}
```

Then delete the theme and its `declare module` block from the layout, and import it instead:

```tsx
// src/app/_layout.tsx
import { ThemeProvider, ToastProvider } from '@jcatterall/charlie';
import { fontFiles } from '@jcatterall/charlie/fonts';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import {
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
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

### What the layout does

- **`GestureHandlerRootView`** stays at the root. Swiping a toast away, swiping a row to remove it and dragging grid cards all need it.
- **`ThemeProvider`** follows the phone's light or dark setting. To force one, for example from a setting in your app, pass `scheme="light"` or `scheme="dark"`.
- **`useFonts`** loads the typefaces before the first screen shows.

### What you installed

- **`react-native-sortables`** draws the card grid (`BlockGrid`). Install it even if you never show a grid. Charlie's main entry exports the grid, so the app fails to bundle without it. The package lists it as optional, but in practice it is required.
- **The two `@expo-google-fonts` packages** are the default typefaces. With [your own typefaces](theming.md#brand-neutrals-accent-and-typefaces), leave them out, along with the `fontFiles` import.
- **The note editor** (`@jcatterall/charlie/notes`) needs two more packages. See [Notes](components/notes.md).

### Turn on the checks

Add the lint rules. A screen that styles itself then fails the lint run:

```js
// eslint.config.js
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const charlie = require('@jcatterall/charlie/eslint');

module.exports = defineConfig([
  expoConfig,
  charlie.screens({ files: ['src/app/**/*.tsx'] }),
]);
```

Add a contrast test for your own areas. It imports the theme from [its own file](#keep-the-theme-in-its-own-file):

```ts
// src/__tests__/theme-test.ts
import { checkThemeContrast } from '@jcatterall/charlie';
import { theme } from '../theme';

test('every colour pair reads, in light and dark', () => {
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
"setupFiles": [
  "./node_modules/react-native-gesture-handler/jestSetup.js",
  "./jest.setup.js"
]
```

```js
// jest.setup.js
jest.mock('react-native-worklets', () =>
  require('react-native-worklets/src/mock'),
);
```

Without the mock, every test that imports charlie fails on import. Charlie's own tests use Reanimated's resolver instead (`"resolver": "react-native-reanimated/jest/resolver"`), which also works.

### Give Claude the design rules

```bash
npx charlie skill
```

This copies charlie's design rules into `.claude/skills/charlie-design/`, matched to the version you installed. Run it again after each upgrade. See [AI agents](ai-agents.md).

## Next

- [Theming](theming.md): your own neutrals, accent and typefaces.
- [Areas and shapes](areas-and-shapes.md): adding an area, drawing your own shape.
- [Principles](principles.md): the rules every screen follows.
