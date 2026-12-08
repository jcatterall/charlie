// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');
const charlie = require('./packages/charlie/eslint');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['**/node_modules/**', '**/lib/**', '**/dist/**', '**/.expo/**'] },
  { files: ['packages/charlie/bin/**', 'packages/charlie/eslint/**', 'apps/docs/scripts/**'], languageOptions: { globals: globals.node } },
  {
    files: ['jest.setup.js', '**/__tests__/**'],
    languageOptions: { globals: { ...globals.node, ...globals.jest } },
    // Tests capture a hook's result into a variable and load mocks with require, which the app rules forbid.
    rules: { 'react-hooks/globals': 'off', '@typescript-eslint/no-require-imports': 'off', 'import/no-named-as-default-member': 'off' },
  },
  // The docs app is built the way an app should be: its pages only compose charlie components.
  charlie.screens({ files: ['apps/docs/src/app/**/*.tsx'], designSystem: '@jcatterall/charlie' }),
]);
