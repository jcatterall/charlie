/**
 * The default typeface files under the names the default theme asks for. Load them once before the first screen:
 *
 *   import { fontFiles } from '@jcatterall/charlie/fonts';
 *   const [loaded] = useFonts(fontFiles);
 *
 * Kept apart from the main entry, so an app with its own fonts does not need these two packages installed.
 * Both typefaces are under the SIL Open Font Licence; ship its text with the app.
 */
export const fontFiles = {
  BricolageGrotesque_700Bold: require('@expo-google-fonts/bricolage-grotesque/700Bold/BricolageGrotesque_700Bold.ttf'),
  BricolageGrotesque_800ExtraBold: require('@expo-google-fonts/bricolage-grotesque/800ExtraBold/BricolageGrotesque_800ExtraBold.ttf'),
  Figtree_400Regular: require('@expo-google-fonts/figtree/400Regular/Figtree_400Regular.ttf'),
  Figtree_500Medium: require('@expo-google-fonts/figtree/500Medium/Figtree_500Medium.ttf'),
  Figtree_600SemiBold: require('@expo-google-fonts/figtree/600SemiBold/Figtree_600SemiBold.ttf'),
  Figtree_700Bold: require('@expo-google-fonts/figtree/700Bold/Figtree_700Bold.ttf'),
  Figtree_400Regular_Italic: require('@expo-google-fonts/figtree/400Regular_Italic/Figtree_400Regular_Italic.ttf'),
  Figtree_500Medium_Italic: require('@expo-google-fonts/figtree/500Medium_Italic/Figtree_500Medium_Italic.ttf'),
  Figtree_600SemiBold_Italic: require('@expo-google-fonts/figtree/600SemiBold_Italic/Figtree_600SemiBold_Italic.ttf'),
  Figtree_700Bold_Italic: require('@expo-google-fonts/figtree/700Bold_Italic/Figtree_700Bold_Italic.ttf'),
} as const satisfies Record<string, number>;
