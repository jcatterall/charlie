/**
 * The three pastes, the same as steps 1 to 3 of packages/charlie/docs/getting-started.md: change both together. Lines stay
 * within 68 characters, the width of the panel at 1440.
 */
export const INSTALL = `npx expo install react-native-reanimated react-native-worklets
npx expo install react-native-gesture-handler expo-symbols
npx expo install react-native-safe-area-context expo-font
npx expo install @expo-google-fonts/bricolage-grotesque
npx expo install @expo-google-fonts/figtree
npm install @jcatterall/charlie react-native-sortables@^1.10`;

export const LAYOUT = `import {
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
}`;

export const SCREEN = `import {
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
}`;
