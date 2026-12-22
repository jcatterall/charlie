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
          Charlie gives an Expo app the parts of a phone screen, ready-made: soft coloured blocks, pill buttons, lists, sheets, charts and a dim dark mode.
          Every component works with one thumb, follows WCAG 2.2 AA by default, and looks the same on iPhone and Android. The examples here run on the
          web, at phone width.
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
          <Code lang="bash" text="npm install @jcatterall/charlie react-native-sortables@^1.10" />
        </Section>
      </Article>
    </Screen>
  );
}
