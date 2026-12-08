import { Block, BlockTitle, Header, Screen, Section, Text } from '@jcatterall/charlie';
import { router } from 'expo-router';

import { pages } from '../content.generated';
import { Article } from '../docs-ui/DocPage';
import { PhoneColumn } from '../docs-ui/ExampleFrame';
import { Code } from '../docs-ui/Markdown';

const firstComponent = pages.find((p) => p.section === 'Components')?.slug ?? 'getting-started';

export default function Home() {
  return (
    <Screen>
      <Article>
        <Header title="Charlie" subtitle="Soft Blocks for phone apps" />
        <Text>
          A design system for Expo phone apps first: soft coloured blocks, one shape per kind of thing, two typefaces, pill buttons and a dim
          dark mode. Every component is built for one thumb on a phone screen, is accessible by default, and is the same on iPhone and Android.
          It also runs on the web, which is how you are seeing it here.
        </Text>
        <PhoneColumn>
          <Block area="milk" onPress={() => router.push('/getting-started')} label="Getting started" hint="Opens the guide">
            <BlockTitle area="milk" title="Getting started" />
            <Text variant="heading">Your first themed screen</Text>
            <Text variant="secondary" tone="muted">About 15 minutes</Text>
          </Block>
          <Block area="pea" onPress={() => router.push(`/${firstComponent}` as never)} label="Components" hint="Opens the components">
            <BlockTitle area="pea" title="Components" />
            <Text variant="heading">Every component, live</Text>
            <Text variant="secondary" tone="muted">Shown at phone width</Text>
          </Block>
          <Block area="marmalade" onPress={() => router.push('/theming')} label="Theming" hint="Opens the theming guide">
            <BlockTitle area="marmalade" title="Theming" />
            <Text variant="heading">Your areas, your brand</Text>
            <Text variant="secondary" tone="muted">Colours, shapes and fonts</Text>
          </Block>
        </PhoneColumn>
        <Section title="Install">
          <Code lang="bash" text="npm install @jcatterall/charlie" />
        </Section>
      </Article>
    </Screen>
  );
}
