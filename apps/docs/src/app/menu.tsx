import { Screen } from '@jcatterall/charlie';

import { Article } from '../docs-ui/DocPage';
import { PageList, SchemeToggle } from '../docs-ui/Nav';

export default function Menu() {
  return (
    <Screen>
      <Article>
        <SchemeToggle />
        <PageList />
      </Article>
    </Screen>
  );
}
