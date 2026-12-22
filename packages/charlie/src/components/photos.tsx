import { Children, type ReactNode } from 'react';
import { Image, View, type ImageSourcePropType } from 'react-native';

import { space, touch, useColors, useOptionalArea, useTheme, type Area } from '../theme';
import { Mark } from './Mark';
import { AnimatedPressable, usePress } from './press';
import { plainText, Text, useStacked, type RichText } from './primitives';

/**
 * A photo with its caption under it. The frame takes its shape from `aspect` before the photo arrives, so nothing moves
 * when it does. Behind the photo, while it loads, when it fails or when `source` is null, is a placeholder: with `area`
 * that area's block with its shape in the corner, otherwise the quiet fill. The caption is never laid over the photo,
 * so it reads on any picture. A button when `onPress` is given.
 */
export function PhotoTile({ source, title, subtitle, aspect = 1, area, onPress, label, size = 'md' }: {
  /** The photo, or null when there is none yet. */
  source: ImageSourcePropType | null;
  /**
   * A string, or `RichText` runs to set a botanical name's genus and species in italic. Leave it out when the page's own
   * title, under the photo, already names it, and the caption is only the subtitle (a photo credit).
   */
  title?: RichText; subtitle?: RichText;
  /** The frame's width divided by its height: 1 is square, 4 / 3 is landscape. */
  aspect?: number;
  area?: Area;
  onPress?: () => void;
  /** What a screen reader says, in place of the title and subtitle. */
  label?: string;
  /** `lg` for one photo across the page: a heading for its title and a larger corner shape. */
  size?: 'md' | 'lg';
}) {
  const { radius } = useTheme();
  const color = useColors();
  const look = useOptionalArea(area);
  const spoken = label ?? [title, subtitle].filter((part): part is RichText => part !== undefined).map(plainText).join(', ');
  const big = size === 'lg';
  const { style: pressed, ...press } = usePress({ fade: 'slight' });
  const content = (
    <>
      <View testID="photo-frame" style={{ width: '100%', aspectRatio: aspect, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: look?.block ?? color.fill }}>
        {area && look ? (
          <View pointerEvents="none" style={{ position: 'absolute', right: big ? -20 : -14, bottom: big ? -26 : -18 }}>
            <Mark area={area} size={big ? 132 : 92} tint={look.shape} turn={-8} />
          </View>
        ) : null}
        {source ? (
          <Image testID="photo" source={source} accessible={false} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} />
        ) : null}
      </View>
      <View style={{ gap: space.xxs }}>
        {title !== undefined ? <Text variant={big ? 'heading' : 'bodyStrong'}>{title}</Text> : null}
        {subtitle ? <Text variant="secondary" tone="muted">{subtitle}</Text> : null}
      </View>
    </>
  );
  if (!onPress) return <View accessible accessibilityLabel={spoken} style={{ gap: space.sm }}>{content}</View>;
  return (
    <AnimatedPressable {...press} onPress={onPress} accessibilityRole="button" accessibilityLabel={spoken}
      style={[{ gap: space.sm, minHeight: touch }, pressed]}>
      {content}
    </AnimatedPressable>
  );
}

/**
 * `PhotoTile`s two to a row, each the same width, with the usual gap between. An odd last tile keeps its half. At very
 * large text sizes there is one to a row, so no caption is squeezed into half the page.
 */
export function PhotoGrid({ children }: { children: ReactNode }) {
  const perRow = useStacked() ? 1 : 2;
  const tiles = Children.toArray(children);
  const rows: ReactNode[][] = [];
  for (let i = 0; i < tiles.length; i += perRow) rows.push(tiles.slice(i, i + perRow));
  return (
    <View style={{ gap: space.md }}>
      {rows.map((row, i) => (
        <View key={i} testID="photo-row" style={{ flexDirection: 'row', gap: space.md }}>
          {row.map((tile, j) => <View key={j} style={{ flex: 1 }}>{tile}</View>)}
          {row.length < perRow ? <View style={{ flex: 1 }} /> : null}
        </View>
      ))}
    </View>
  );
}
