import { EmptyState, Screen } from '@jcatterall/charlie';
import { router, useLocalSearchParams } from 'expo-router';

import { pages } from '../content.generated';
import { Article, DocPage } from '../docs-ui/DocPage';

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return pages.map((p) => ({ slug: p.slug }));
}

export default function Doc() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const page = pages.find((p) => p.slug === slug);
  if (!page) {
    return (
      <Screen>
        <Article>
          <EmptyState art="sheets" area="milk" title="No page here" line="It may have moved." action={{ label: 'Go to the start', onPress: () => router.replace('/') }} />
        </Article>
      </Screen>
    );
  }
  return <DocPage page={page} />;
}
