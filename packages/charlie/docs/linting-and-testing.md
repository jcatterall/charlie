# Linting and testing

This page shows how to check an app built with charlie. Charlie gives two automated checks: a lint config that keeps screens built from components, and a contrast test for the app's own theme. Neither can see a cluttered screen or a title drawn twice, so the last section covers checking by eye on devices.

## The screens lint config

Add charlie's lint config to the app's ESLint config, and point it at the folder that holds the screens:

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

It fails a screen file that does any of these:

| Does | Example | Message |
|---|---|---|
| Imports a drawing primitive | `import { View } from 'react-native'` | Use a component from charlie |
| Passes a style | `<Thing style={{ padding: 4 }} />` | No inline styles in screens |
| Writes a colour by hand | `'#FFAA00'`, `'rgb(0,0,0)'` | No hard-coded colours |

A style also counts when it is passed as `contentContainerStyle`, `imageStyle` or `textStyle`. Other React Native exports, such as `Platform` and `Linking`, are still allowed.

**Options**

| Option | What it does |
|---|---|
| `files` | Which files are screens. The default covers `app/`, `src/app/` and `src/screens/`. |
| `ignores` | Files to leave out. |
| `allow` | Primitives to permit, such as `['Image']` for photos until charlie has a photo component. |
| `designSystem` | The package name the messages tell people to use. The default is `@jcatterall/charlie`. |

**Don't** add `eslint-disable` comments to get past it. If a screen needs a look that does not exist, add or extend a component in charlie, with a test.

If an existing app has many screens that fail, turn the rule on for new folders first. Then move screens across one at a time.

## The contrast test

Add one test that checks every colour pair in the app's theme:

```ts
import { checkThemeContrast } from '@jcatterall/charlie';
import { theme } from '../theme';

test('every colour pair in the theme reads, in light and dark', () => {
  expect(checkThemeContrast(theme)).toEqual([]);
});
```

It checks these pairs, in light and dark:

| What | Against | Needs |
|---|---|---|
| Ink and muted text | The page, cards and quiet controls | 4.5:1 |
| Accent, ok, warn and danger text | The page and cards | 4.5:1 |
| The `placeholder` colour | A card | 4.5:1 |
| The `outline` edge | The page and cards | 3:1 |
| Toast text | The `bar` colour | 4.5:1 |
| Button text | Each filled button | 4.5:1 |
| Ink and muted text, for every area | Its block, its soft block, and over its corner shape | 4.5:1 |
| Every area's mark | Its block and soft block | 3:1 |
| Every area's mark | The page, cards and quiet fills, where charts, range bars and timelines draw it | 3:1 |
| A chosen segment | Its track | 3:1 |

Each failure names the pair and the colours, so you know which colour to change:

```text
dark: muted text on area "water" block is 4.12:1 (#B9B3CA on #3A4A80); needs 4.5:1
```

In development, `ThemeProvider` also logs the same list once.

## Jest setup

Three things in the app's Jest config let tests import charlie (see [Getting started](getting-started.md)):

1. Add charlie to `transformIgnorePatterns`, because it ships modern JavaScript.
2. List gesture handler's `jestSetup.js` in `setupFiles`.
3. Mock `react-native-worklets` in a file listed in `setupFiles`. Without the mock, any test that imports charlie fails on import.

Charlie's own tests use `jest-expo` and Testing Library. Its `__tests__` folder is a good model for an app's component tests:

- Find controls by role and name, such as `getByRole('button', { name: 'Save plant' })`. This also checks the label.
- Check a touch target by adding the control's height and its `hitSlop`.
- Render with Reduce Motion on, and check the still version is complete.

**Render inside your theme.** A component outside `ThemeProvider` uses charlie's default theme, which does not know your areas. So `<Block area="water">` throws `the theme "Soft Blocks" has no area "water"`. Wrap Testing Library's `render` once, in a file listed in Jest's `setupFiles`:

```js
// jest.setup.js
jest.mock('@testing-library/react-native', () => {
  const actual = jest.requireActual('@testing-library/react-native');
  const React = require('react');
  const themed = (Outer) => function Themed({ children }) {
    const { ThemeProvider } = require('@jcatterall/charlie');
    const { theme } = require('./src/theme');
    return React.createElement(ThemeProvider, { theme }, Outer ? React.createElement(Outer, null, children) : children);
  };
  const render = (ui, options = {}) => actual.render(ui, { ...options, wrapper: themed(options.wrapper) });
  // A proxy, not a copy: `screen` and the other exports are getters that must stay live.
  return new Proxy(actual, { get: (target, key) => (key === 'render' ? render : target[key]) });
});
```

## Checking on devices

Tests pass on screens that are wrong. For example, a page title that looks like a caption, or a row's second line that has grown into a sentence. Faults like these are found by looking at screenshots, not by tests.

### Both platforms, after every shared change

**Look at an iPhone simulator and an Android emulator after every change to something shared.** That means a theme, a component in the app's own kit, a row used on several screens, or charlie itself.

The two platforms differ where it matters:

- Text wraps at different points.
- The tab bar, sheets and keyboard behave differently.
- A font file that failed to load shows as the system font on one and not the other.

A change to one screen needs that screen checked on both. A change to a shared part needs every screen that uses it, or at least one screen of each kind.

When several people or agents build at once, one of them drives the devices. Builders run the type check and report. The lead looks at each screen on both platforms and sends faults back. If two builders reload one simulator, each sees the other's half-made screens.

**Say what was not looked at.** "Checked on iPhone; Android not run" is a useful report. "Verified" with one platform unseen is not.

### Screenshot the viewport, not the whole page

On the web, screenshot the window as a person sees it, then scroll and take the next one. Don't use a full-page capture (`fullPage: true` in Playwright, or "capture full size" in a browser's tools).

A full-page capture lays out the whole scroll height at once. Anything that sticks or fades as the page scrolls is caught part way: a sticky title bar, a floating tab bar, a header that fades in after the large title scrolls away. For example, a full-page capture can show a faint second copy of the page title at the top. That is the sticky bar caught half way through its fade, not a fault in the page.

```ts
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: 'week-390.png' });            // Do: what a person sees.
await page.mouse.wheel(0, 700);
await page.screenshot({ path: 'week-390-2.png' });

await page.screenshot({ path: 'week.png', fullPage: true }); // Don't: sticky and fading parts are caught mid-way.
```

Take each screen at a phone's width (390) and a wide one (1280). Keep the "before" set from the start of the work beside the "after" set.

### Using a charlie that is not published yet

An app can build against unreleased changes to charlie by copying charlie's folder into its `node_modules`. If the bundler reloads while the copy is half done, the app runs with some files new and some old. It then fails with an error far from the cause. For example, `undefined is not a function` inside `GroupRow`, because `lists.tsx` had been copied and the file it imports had not.

**Copy to a folder beside the target, then swap the two in one step.** The bundler then only ever sees a whole package:

```bash
SRC=~/dev/charlie/packages/charlie
DST=node_modules/@jcatterall/charlie
rsync -a --delete --exclude node_modules --exclude __tests__ "$SRC/" "$DST.next/"
mv "$DST" "$DST.old" && mv "$DST.next" "$DST" && rm -rf "$DST.old"
```

- **Don't** `rsync` straight into `node_modules/@jcatterall/charlie` while Metro or Vite is running.
- If an error appears in a charlie component straight after a copy, reload once before reading the code.
- This leaves `package.json` naming a version the folder does not match. Release charlie and install it properly before committing the app's change.
