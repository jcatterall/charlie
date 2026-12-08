# Linting and testing

Charlie gives an app two automated checks: a lint config that keeps screens composed from components, and a contrast check for the app's own theme.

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
- button text on each filled button (4.5:1),
- for every area: ink and muted text on its block, its soft block and over its corner shape (4.5:1), and its mark on its block (3:1),
- a chosen segment against its track (3:1).

A failure reads like `dark: muted text on area "water" block is 4.12:1 (#B9B3CA on #3A4A80); needs 4.5:1`, so you know which colour to change. In development, `ThemeProvider` logs the same list once.

## Jest setup

Charlie ships modern JavaScript, so add it to `transformIgnorePatterns` (see [Getting started](getting-started.md)). Its own tests use `jest-expo` and Testing Library, and its `__tests__` folder is a good model for an app's component tests:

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
