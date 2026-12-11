# Linting and testing

Charlie gives an app two automated checks: a lint config that keeps screens composed from components, and a contrast check for the app's own theme. Neither can see a cluttered screen or a title drawn twice, so the last section is how to check by looking.

## The screens lint config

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

It fails a screen file that:

| Does | Example | Message |
|---|---|---|
| Imports a drawing primitive | `import { View } from 'react-native'` | Use a component from charlie |
| Passes a style | `<Thing style={{ padding: 4 }} />` | No inline styles in screens |
| Writes a colour by hand | `'#FFAA00'`, `'rgb(0,0,0)'` | No hard-coded colours |

Options:

- `files`: which files are screens. The default covers `app/`, `src/app/` and `src/screens/`.
- `ignores`: files to leave out.
- `allow`: primitives to permit, such as `['Image']` for photos until charlie has a photo component.

Other React Native exports, such as `Platform` and `Linking`, stay allowed.

**Don't** add `eslint-disable` comments to get past it. If a screen needs a look that does not exist, add or extend a component in charlie with a test. If an existing app has many screens that fail, turn the rule on for new folders first and move screens across one at a time.

## The contrast test

```ts
import { checkThemeContrast } from '@jcatterall/charlie';
import { theme } from '../theme';

test('every colour pair in the theme reads, in light and dark', () => {
  expect(checkThemeContrast(theme)).toEqual([]);
});
```

It checks, in light and dark:

- ink and muted text on the page, cards and quiet controls (4.5:1),
- accent, ok, warn and danger text on the page and cards (4.5:1),
- the `placeholder` colour on a card (4.5:1), and the `outline` edge on the page and cards (3:1),
- toast text on the `bar` colour, and button text on each filled button (4.5:1),
- for every area: ink and muted text on its block, its soft block and over its corner shape (4.5:1), and its mark on its block and soft block (3:1),
- for every area: its mark on the page, cards and quiet fills (3:1), because charts, range bars and timelines draw it there,
- a chosen segment against its track (3:1).

A failure reads like `dark: muted text on area "water" block is 4.12:1 (#B9B3CA on #3A4A80); needs 4.5:1`, so you know which colour to change. In development, `ThemeProvider` logs the same list once.

## Jest setup

Charlie ships modern JavaScript, so add it to `transformIgnorePatterns`, and list gesture handler's `jestSetup.js` and a mock of `react-native-worklets` in `setupFiles` (see [Getting started](getting-started.md)); without the mock, any test that imports charlie fails on import. Its own tests use `jest-expo` and Testing Library, and its `__tests__` folder is a good model for an app's component tests:

- query by role and name (`getByRole('button', { name: 'Save entry' })`), which also checks the label;
- check touch targets with the control's height plus its `hitSlop`;
- render with Reduce Motion on and check the still version is complete.

**Render inside your theme.** A component outside `ThemeProvider` uses charlie's default theme, which does not know your areas, so `<Block area="water">` throws `the theme "Soft Blocks" has no area "water"`. Wrap Testing Library's `render` once, in a file listed in Jest's `setupFiles`:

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

Tests pass on screens that are wrong. The faults found in Trowel's redesign, such as a page title that read as a caption and a row's second line that had grown into a sentence, were found by looking at screenshots, not by a test.

### Both platforms, after every shared change

**Look at an iPhone simulator and an Android emulator after every change to something shared**: a theme, a component of the app's own kit, a row used on several screens, or charlie itself. The two differ where it matters: text wraps at different points, the tab bar, sheets and keyboard behave differently, and a font file that failed to load shows as the system's face on one and not the other. A change to one screen needs that screen on both; a change to a shared part needs every screen that uses it, or at least one of each kind.

When several people or agents build at once, one of them drives the devices. Builders run the type check and report; the lead looks at each screen on both platforms and sends faults back. Two builders reloading one simulator see each other's half-made screens.

**Say what was not looked at.** "Checked on iPhone; Android not run" is a useful report. "Verified" with one platform unseen is not.

### Screenshot the viewport, not the whole page

On the web, take screenshots of the window as a person sees it, and scroll to take the next one. Do not use a full-page capture (`fullPage: true` in Playwright, "capture full size" in a browser's tools). A full-page capture lays the whole scroll height out at once, and anything that sticks or fades with scrolling, a sticky title bar, a floating tab bar, a header that fades in after the large title leaves, is caught part way through. In Trowel's web redesign a full-page capture showed a faint second copy of the page's title at the top; it was the sticky bar caught in the middle of its fade, and was first reported as a fault in the page.

```ts
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: 'week-390.png' });            // Do: what a person sees.
await page.mouse.wheel(0, 700);
await page.screenshot({ path: 'week-390-2.png' });

await page.screenshot({ path: 'week.png', fullPage: true }); // Don't: sticky and fading parts are caught mid-way.
```

Take each screen at a phone's width (390) and a wide one (1280), and keep the "before" set from the start of the work beside the "after".

### Using a charlie that is not published yet

An app sometimes builds against changes to charlie that have not been released, by copying charlie's folder into its `node_modules`. If the bundler reloads while the copy is half done, the app runs with some files new and some old, and fails with an error that points nowhere near the cause: in Trowel, `undefined is not a function` inside `GroupRow`, because `lists.tsx` had arrived and the file it imports had not.

**Copy to a folder beside the target, then swap the two in one step**, so the bundler only ever sees a whole package:

```bash
SRC=~/dev/charlie/packages/charlie
DST=node_modules/@jcatterall/charlie
rsync -a --delete --exclude node_modules --exclude __tests__ "$SRC/" "$DST.next/"
mv "$DST" "$DST.old" && mv "$DST.next" "$DST" && rm -rf "$DST.old"
```

- **Don't** `rsync` straight into `node_modules/@jcatterall/charlie` while Metro or Vite is running.
- If an error appears in a charlie component straight after a copy, reload once before reading the code.
- This leaves `package.json` naming a version the folder is not. Release charlie and install it properly before the app's change is committed.
