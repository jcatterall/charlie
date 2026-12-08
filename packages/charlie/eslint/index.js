/**
 * Lint rules that keep screens composed from charlie components. Extend it in an app's flat config:
 *
 *   const charlie = require('@jcatterall/charlie/eslint');
 *   module.exports = defineConfig([expoConfig, charlie.screens({ files: ['src/app/**\/*.tsx'] })]);
 *
 * It fails a screen that imports React Native's drawing primitives, passes a `style` prop, or writes a colour by hand.
 * When a screen needs a look that does not exist yet, add it to the design system with a test. Do not disable the rule.
 */

/** The React Native exports a screen may not use, because a charlie component does the job and keeps the look consistent. */
const PRIMITIVES = [
  'View', 'Text', 'TextInput', 'Pressable', 'TouchableOpacity', 'TouchableHighlight', 'TouchableWithoutFeedback',
  'ScrollView', 'StyleSheet', 'ActivityIndicator', 'Image', 'ImageBackground', 'Switch', 'Button',
];

/** Where screens usually live in an Expo Router app. */
const DEFAULT_FILES = ['app/**/*.{ts,tsx}', 'src/app/**/*.{ts,tsx}', 'src/screens/**/*.{ts,tsx}'];

/**
 * @param {{ files?: string[], ignores?: string[], allow?: string[], designSystem?: string }} [options]
 *   `files`: the screen files to check. `ignores`: files to leave out. `allow`: primitives to permit anyway, such as
 *   'Image' for a photo until charlie has a photo component. `designSystem`: the package named in messages.
 */
function screens(options = {}) {
  const { files = DEFAULT_FILES, ignores = [], allow = [], designSystem = '@jcatterall/charlie' } = options;
  const useShared = `Use a component from ${designSystem}, so every screen stays consistent. If none fits, add one there with a test.`;
  return {
    name: 'charlie/screens',
    files,
    ignores,
    rules: {
      'no-restricted-imports': ['error', {
        paths: [{ name: 'react-native', importNames: PRIMITIVES.filter((p) => !allow.includes(p)), message: useShared }],
      }],
      'no-restricted-syntax': ['error',
        // Only a style given as an expression: a plain word such as expo-status-bar's `style="auto"` is not a style.
        { selector: "JSXAttribute[name.name='style'][value.type='JSXExpressionContainer']", message: `No inline styles in screens. ${useShared}` },
        { selector: "JSXAttribute[name.name=/^(contentContainerStyle|imageStyle|textStyle)$/][value.type='JSXExpressionContainer']", message: `No inline styles in screens. ${useShared}` },
        { selector: 'Literal[value=/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/]', message: `No hard-coded colours. Use a token through useColors() or an area from ${designSystem}.` },
        { selector: 'TemplateElement[value.raw=/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b/]', message: `No hard-coded colours. Use a token through useColors() or an area from ${designSystem}.` },
        { selector: "Literal[value=/^(rgb|rgba|hsl|hsla)\\(/]", message: `No hard-coded colours. Use a token through useColors() or an area from ${designSystem}.` },
      ],
    },
  };
}

module.exports = { screens, PRIMITIVES, DEFAULT_FILES };
