import { Linter } from 'eslint';
import tseslint from 'typescript-eslint';

const charlie = require('../../eslint');

function lint(code: string, options?: object) {
  const linter = new Linter({ configType: 'flat' });
  return linter.verify(code, [
    { files: ['**/*.tsx'], languageOptions: { parser: tseslint.parser as never, parserOptions: { ecmaFeatures: { jsx: true } } } },
    charlie.screens({ files: ['src/app/**/*.tsx'], ...options }),
  ], 'src/app/index.tsx').map((m) => m.message);
}

describe('the screens lint config', () => {
  it('passes a screen built only from charlie components', () => {
    expect(lint(`import { Screen, Text } from '@jcatterall/charlie';\nexport default () => <Screen><Text tone="muted">Hi</Text></Screen>;`)).toEqual([]);
  });
  it('fails importing a React Native primitive', () => {
    expect(lint(`import { View } from 'react-native';\nexport default () => <View />;`)[0]).toMatch(/Use a component from @jcatterall\/charlie/);
  });
  it('lets a screen import other React Native exports, and allow a listed primitive', () => {
    expect(lint(`import { Linking, Platform } from 'react-native';`)).toEqual([]);
    expect(lint(`import { Image } from 'react-native';`, { allow: ['Image'] })).toEqual([]);
  });
  it('fails an inline style, as an object or a variable', () => {
    expect(lint(`export default () => <Thing style={{ padding: 4 }} />;`)[0]).toMatch(/No inline styles/);
    expect(lint(`const s = {}; export default () => <Thing style={s} />;`)[0]).toMatch(/No inline styles/);
    expect(lint(`export default () => <Thing contentContainerStyle={{ gap: 4 }} />;`)[0]).toMatch(/No inline styles/);
  });
  it('lets a prop named style that takes a word, such as the status bar\'s light or dark', () => {
    expect(lint(`export default () => <StatusBar style="auto" />;`)).toEqual([]);
  });
  it('fails a hard-coded colour in any form', () => {
    for (const colour of [`'#FFAA00'`, `'#fff'`, `'#00000080'`, `'rgb(0, 0, 0)'`, '`#AABBCC`']) {
      expect(lint(`const c = ${colour};`)[0]).toMatch(/No hard-coded colours/);
    }
  });
  it('leaves files outside the screen folders alone', () => {
    const linter = new Linter({ configType: 'flat' });
    const out = linter.verify(`import { View } from 'react-native';`, [charlie.screens({ files: ['src/app/**/*.tsx'] })], 'src/lib/thing.tsx');
    expect(out.filter((m) => m.ruleId)).toEqual([]);
  });
});
