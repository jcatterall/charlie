import { Card, Text, space, useColors } from '@jcatterall/charlie';
import type { ReactNode } from 'react';

/** A short "Do" or "Don't" card, for the pairs in the guides. */
export function Verdict({ good, children }: { good: boolean; children: ReactNode }) {
  const color = useColors();
  return (
    <Card style={{ flex: 1, minWidth: 220, gap: space.sm, borderTopWidth: 4, borderTopColor: good ? color.ok : color.danger }}>
      <Text variant="section" tone={good ? 'ok' : 'danger'}>{good ? 'Do' : "Don't"}</Text>
      {children}
    </Card>
  );
}
