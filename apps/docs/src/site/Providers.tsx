import { ThemeProvider, ToastProvider } from '@jcatterall/charlie';
import { fontFiles } from '@jcatterall/charlie/fonts';
import { loadAsync, useFonts } from 'expo-font';
import { useEffect, type ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSite } from './scheme';
import { siteTheme } from './siteTheme';

type FontName = keyof typeof fontFiles;
const names = Object.keys(fontFiles) as FontName[];
const pick = (italic: boolean) => Object.fromEntries(names.filter((n) => n.endsWith('_Italic') === italic).map((n) => [n, fontFiles[n]]));
const upright = pick(false);
const italic = pick(true);

/** Everything an app built with charlie wraps itself in, in the site's own colours. */
export function Providers({ children }: { children: ReactNode }) {
  // The pages render while the fonts load, so a static page is never blank.
  useFonts(upright);
  // Italics show in a few examples only, so they do not hold up the first page.
  useEffect(() => { loadAsync(italic).catch(() => {}); }, []);
  const { scheme } = useSite();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider theme={siteTheme} scheme={scheme}>
          <ToastProvider offset={16}>{children}</ToastProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
