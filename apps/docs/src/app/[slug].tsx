import { useLocalSearchParams } from 'expo-router';

import { pages } from '../content.generated';
import { DocPage } from '../site/docs/DocPage';
import { Lost } from '../site/docs/Lost';

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return pages.map((p) => ({ slug: p.slug }));
}

export default function Doc() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const page = pages.find((p) => p.slug === slug);
  return page ? <DocPage page={page} /> : <Lost />;
}
