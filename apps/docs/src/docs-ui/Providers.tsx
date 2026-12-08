import { defaultTheme, ThemeProvider, ToastProvider, type Scheme } from '@jcatterall/charlie';
import { fontFiles } from '@jcatterall/charlie/fonts';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

type Choice = Scheme | 'system';
const SchemeChoice = createContext<{ choice: Choice; setChoice: (c: Choice) => void; mounted: boolean }>({ choice: 'system', setChoice: () => {}, mounted: false });

/** The light, dark or follow-the-system choice for the whole docs site. */
export function useSchemeChoice() {
  return useContext(SchemeChoice);
}

const noSubscribe = () => () => {};

/** Everything an app built with charlie wraps itself in, plus the docs' own scheme switch. */
export function Providers({ children }: { children: ReactNode }) {
  // The pages render while the fonts load, so a static page is never blank; the text swaps face when they arrive.
  useFonts(fontFiles);
  const [choice, setChoice] = useState<Choice>('system');
  // The static HTML is drawn without a window, at phone width in light mode. The first render in the browser matches it, then
  // the page takes the real width and scheme, so React can hydrate the HTML instead of throwing it away.
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);
  const phone = useColorScheme();
  const value = useMemo(() => ({ choice, setChoice, mounted }), [choice, mounted]);
  const scheme = mounted ? choice : 'light';
  const dark = scheme === 'dark' || (scheme === 'system' && phone === 'dark');
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SchemeChoice.Provider value={value}>
          <ThemeProvider theme={defaultTheme} scheme={scheme}>
            <ToastProvider offset={16}>
              <StatusBar style={dark ? 'light' : 'dark'} />
              {children}
            </ToastProvider>
          </ThemeProvider>
        </SchemeChoice.Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
