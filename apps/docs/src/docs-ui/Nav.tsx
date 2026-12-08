import { MarkBadge, Segmented, Text, pressFade, radius, space, useColors } from '@jcatterall/charlie';
import { Link, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { pages } from '../content.generated';
import { useSchemeChoice } from './Providers';

/** At this width and wider the page list sits beside the page; narrower, it is its own Menu page. */
export const WIDE = 900;

/** Light, dark or the phone's own setting, for checking every example in both. */
export function SchemeToggle() {
  const { choice, setChoice } = useSchemeChoice();
  return <Segmented options={[['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]} value={choice} onChange={setChoice} />;
}

function Brand() {
  return (
    <Link href="/" asChild>
      <Pressable accessibilityRole="link" accessibilityLabel="Charlie home" style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 48, opacity: pressed ? pressFade.light : 1 })}>
        <MarkBadge area="lilac" size={32} />
        <Text variant="heading">Charlie</Text>
      </Pressable>
    </Link>
  );
}

/** One page in the list, set bolder with a bar beside it when it is the page open. */
function PageLink({ slug, title }: { slug: string; title: string }) {
  const color = useColors();
  const path = usePathname();
  const here = path === `/${slug}`;
  return (
    <Link href={`/${slug}` as never} asChild>
      <Pressable accessibilityRole="link" accessibilityState={{ selected: here }}
        style={({ pressed }) => ({ minHeight: 40, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.sm,
          borderLeftWidth: 3, borderLeftColor: here ? color.accent : 'transparent', backgroundColor: here ? color.fill : pressed ? color.press : 'transparent' })}>
        <Text variant="secondary" weight={here ? '700' : '500'}>{title}</Text>
      </Pressable>
    </Link>
  );
}

/** Every page by section. */
export function PageList() {
  return (
    <View style={{ gap: space.lg }}>
      {(['Guides', 'Components'] as const).map((section) => (
        <View key={section} style={{ gap: space.xxs }}>
          <Text variant="caption" tone="muted" accessibilityRole="header" style={{ paddingHorizontal: space.md, marginBottom: space.xs }}>{section.toUpperCase()}</Text>
          {pages.filter((p) => p.section === section).map((p) => <PageLink key={p.slug} slug={p.slug} title={p.title} />)}
        </View>
      ))}
    </View>
  );
}

function Sidebar() {
  const color = useColors();
  return (
    <View style={{ width: 280, borderRightWidth: 1, borderRightColor: color.line, backgroundColor: color.bg }}>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
        <Brand />
        <SchemeToggle />
        <PageList />
      </ScrollView>
    </View>
  );
}

function TopBar() {
  const color = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: insets.top, paddingHorizontal: space.lg,
      borderBottomWidth: 1, borderBottomColor: color.line, backgroundColor: color.bg }}>
      <Brand />
      <Link href="/menu" asChild>
        <Pressable accessibilityRole="link" accessibilityLabel="All pages" hitSlop={4}
          style={({ pressed }) => ({ minHeight: 40, paddingHorizontal: space.lg, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: color.fill, opacity: pressed ? pressFade.medium : 1 })}>
          <Text variant="secondary" weight="700">Menu</Text>
        </Pressable>
      </Link>
    </View>
  );
}

/** The page list beside the page on a wide screen, or a bar with a Menu link on a narrow one. */
export function Shell({ children }: { children: ReactNode }) {
  const color = useColors();
  const { width } = useWindowDimensions();
  // Phone layout first; the sidebar is added once the page knows it has the room.
  const wide = useSchemeChoice().mounted && width >= WIDE;
  return (
    <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column', backgroundColor: color.bg }}>
      {wide ? <Sidebar /> : <TopBar />}
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}
