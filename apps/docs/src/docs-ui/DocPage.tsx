import { Screen, Text, space } from '@jcatterall/charlie';
import type { ReactNode } from 'react';
import { Linking, Platform, Text as RNText, View } from 'react-native';

import type { Page } from '../content.generated';
import { Markdown } from './Markdown';
import { rawPath, SITE } from './links';

/** A readable column: long lines are hard to follow, so the page stops widening at about 75 characters of body text. */
export function Article({ children }: { children: ReactNode }) {
  return <View style={{ width: '100%', maxWidth: 760, alignSelf: 'center', gap: space.lg, paddingTop: space.xl }}>{children}</View>;
}

/** A plain link to a file the site serves, such as a page's raw Markdown. */
export function FileLink({ path, label }: { path: string; label: string }) {
  const web = Platform.OS === 'web' ? ({ href: path } as object) : {};
  return (
    <RNText {...web} accessibilityRole="link" onPress={Platform.OS === 'web' ? undefined : () => Linking.openURL(`${SITE}${path.replace(/^\/charlie/, '')}`)}>
      <Text variant="secondary" tone="accent">{label}</Text>
    </RNText>
  );
}

/** One docs page: its Markdown, then a link to the same page as raw Markdown for agents and copy-paste. */
export function DocPage({ page }: { page: Page }) {
  return (
    <Screen>
      <Article>
        <Markdown source={page.body} slug={page.slug} />
        <View style={{ flexDirection: 'row', gap: space.lg, marginTop: space.xl }}>
          <FileLink path={rawPath(page.slug)} label="View Markdown" />
        </View>
      </Article>
    </Screen>
  );
}
