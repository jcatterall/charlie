import { EmptyState, Screen } from '@jcatterall/charlie';
import { router } from 'expo-router';

import { Article } from '../docs-ui/DocPage';

export default function NotFound() {
  return (
    <Screen>
      <Article>
        <EmptyState art="sheets" area="milk" title="No page here" line="It may have moved." action={{ label: 'Go to the start', onPress: () => router.replace('/') }} />
      </Article>
    </Screen>
  );
}
