# charlie

[![npm](https://img.shields.io/npm/v/@jcatterall/charlie)](https://www.npmjs.com/package/@jcatterall/charlie)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)

**Calm, one-thumb phone apps, without designing every screen yourself.**

Charlie is a design system for Expo and React Native apps, published as [`@jcatterall/charlie`](packages/charlie/README.md). Its look is called **Soft Blocks**: soft coloured blocks, one shape for each kind of thing, two typefaces, pill buttons and a dim dark mode. It is for developers who want an app that looks considered and passes accessibility checks, while they spend their time on what the app does.

[![Soft blocks for phone apps: eight soft shapes in a pile beside the headline](apps/docs/public/social.png)](https://jamescatterall.dev/charlie)

**[Read the docs](https://jamescatterall.dev/charlie)** · **[Press every component](https://jamescatterall.dev/charlie/components)** · **[Make a theme](https://jamescatterall.dev/charlie/make)**

## What you get

- **75 components**, from buttons, lists and sheets to bar charts, timelines and a card grid people arrange themselves.
- **Your own areas.** Name the kinds of thing your app tracks (watering, pruning), give each a colour and a shape, and every component uses them. [Pick yours on the site](https://jamescatterall.dev/charlie/make) and copy the code. TypeScript rejects an area your theme does not have.
- **Accessibility built in.** 48-point touch targets, text that wraps instead of being cut off, a still version of every animation for Reduce Motion, and a contrast test for your theme.
- **Guard rails.** A lint config fails any screen that styles things itself, so the look stays the same on every screen.
- **Rules your AI agent can follow.** `npx charlie skill` installs a Claude skill with the design rules and every docs page, matched to your version.

## Quick start

You need an app on Expo SDK 58 or later that uses Expo Router, with its screens in `src/app`.

**1. Install**

```bash
npx expo install react-native-reanimated react-native-worklets
npx expo install react-native-gesture-handler expo-symbols
npx expo install react-native-safe-area-context expo-font
npx expo install @expo-google-fonts/bricolage-grotesque
npx expo install @expo-google-fonts/figtree
npm install @jcatterall/charlie react-native-sortables@^1.10
```

**2. Name your things.** Each area is one kind of thing your app tracks, with its own colour and shape.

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

**3. Build a screen**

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

Start the app and tap the block. A toast says "Basil watered", with an Undo button. [Getting started](https://jamescatterall.dev/charlie/getting-started) goes on to the lint config, the contrast test and the AI rules.

## Why charlie

- **Few things on a screen, each large.** A first screenful holds a title, a few blocks and the start of one list. Someone holding a phone in one hand can choose quickly and tap without aiming.
- **Save first, offer Undo.** Everyday actions happen at once and show a toast with Undo. Only a permanent delete, or a choice such as "this plant or all basil?", asks first.
- **Colour names a kind of thing, never good or bad.** A figure is shown beside the one before it, in plain words, so the person judges it themselves.
- **Plain words.** Buttons say what they do ("Save plant"), errors start "Could not", and empty pages say what is missing ("No plants yet").

These come from the [design language](https://jamescatterall.dev/charlie/design-language): twelve rules for what goes on a screen, each with a reason and a check you can make from a screenshot.

## Docs

| I want to | Go to |
|---|---|
| Put a first screen in my app | [Getting started](https://jamescatterall.dev/charlie/getting-started) |
| Find a component by looking | [Gallery](https://jamescatterall.dev/charlie/components) |
| Choose colours and shapes | [Make a theme](https://jamescatterall.dev/charlie/make), [Colour](https://jamescatterall.dev/charlie/colour), [Theming](https://jamescatterall.dev/charlie/theming) |
| Design a whole screen | [Screen patterns](https://jamescatterall.dev/charlie/screen-patterns), [Forms](https://jamescatterall.dev/charlie/forms), [Empty states](https://jamescatterall.dev/charlie/empty-states), [Wording](https://jamescatterall.dev/charlie/wording) |
| Bring charlie to an existing app | [Migrating](https://jamescatterall.dev/charlie/migrating), or [Upgrading](https://jamescatterall.dev/charlie/upgrading) from an older version |

The same pages are Markdown files in [`packages/charlie/docs`](packages/charlie/docs), and ship inside the npm package. AI agents can read them all at once from [llms-full.txt](https://jamescatterall.dev/charlie/llms-full.txt).

## This repository

```text
packages/charlie/      the published package
  src/theme/           createTheme, palettes, swatches, tokens, contrast check
  src/components/      every component
  src/grid.ts          the card grid's rules, the @jcatterall/charlie/grid entry
  src/widgets.ts       values for home-screen widgets, the @jcatterall/charlie/widgets entry
  src/assets/marks/    the built-in shapes, drawn by bin/marks.mjs
  src/__tests__/       Jest tests, one file per group
  eslint/              the screens lint config apps extend
  bin/                 the `charlie` command: marks and skill
  skill/SKILL.md       the Claude skill apps install
  docs/                every docs page, shipped in the package
  type-tests/          compiled-only checks of the public types
apps/docs/             the docs site: an Expo Router app exported as static web pages
  src/examples*.tsx    the live examples the docs pages show
  src/site/            the site itself: home, gallery, theme maker, search and docs pages
```

| Command | What it does |
|---|---|
| `npm install` | Installs every workspace. |
| `npm test` | Runs the Jest tests. |
| `npm run typecheck` | Rebuilds the docs content, then type-checks the package, its type tests and the docs site. |
| `npm run lint` | Runs ESLint over the repository. |
| `npm run docs` | Serves the docs site locally. `npm run docs:export` exports it as static pages. |
| `npm run build` | Builds the package into `packages/charlie/lib`. |

The version in this repository is 0.4.0. See the [changelog](packages/charlie/CHANGELOG.md), and [contributing and releasing](CONTRIBUTING.md).

## Licence

MIT. The default typefaces, Bricolage Grotesque and Figtree, are under the SIL Open Font Licence.
