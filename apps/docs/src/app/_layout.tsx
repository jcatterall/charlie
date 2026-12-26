import { Slot } from 'expo-router';

import { Providers } from '../site/Providers';
import { Shell } from '../site/shell/Shell';

import '../site/site.css';
import '../site/shell/shell.css';

export default function Layout() {
  return (
    <Providers>
      <Shell>
        <Slot />
      </Shell>
    </Providers>
  );
}
