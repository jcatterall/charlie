import { Stack } from 'expo-router';

import { Shell } from '../docs-ui/Nav';
import { Providers } from '../docs-ui/Providers';

export default function Layout() {
  return (
    <Providers>
      <Shell>
        <Stack screenOptions={{ headerShown: false, animation: 'none' }} />
      </Shell>
    </Providers>
  );
}
