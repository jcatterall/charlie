import { Text, radius, space, useColors } from '@jcatterall/charlie';
import type { ReactNode } from 'react';
import { View } from 'react-native';

/**
 * The frame around a live example: a label, then the real components on the page colour. Charlie is for phone apps first, so
 * every example is shown at phone width, centred, even on a wide screen.
 */
export const PHONE_WIDTH = 420;

export function ExampleFrame({ children, missing }: { children?: ReactNode; missing?: string }) {
  const color = useColors();
  return (
    <View style={{ width: '100%', maxWidth: PHONE_WIDTH, alignSelf: 'center', borderWidth: 1, borderColor: color.line, borderRadius: radius.md, overflow: 'hidden' }}>
      <View style={{ paddingHorizontal: space.md, paddingVertical: space.xs, backgroundColor: color.fill }}>
        <Text variant="caption" tone="muted">Example, at phone width</Text>
      </View>
      <View style={{ padding: space.lg, gap: space.md, backgroundColor: color.bg }}>
        {missing ? <Text tone="danger">{`No example called "${missing}".`}</Text> : children}
      </View>
    </View>
  );
}

/** Real components at phone width, without the example label, as on the landing page. */
export function PhoneColumn({ children }: { children: ReactNode }) {
  return <View style={{ width: '100%', maxWidth: PHONE_WIDTH, alignSelf: 'center', gap: space.md }}>{children}</View>;
}
