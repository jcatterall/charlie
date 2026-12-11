import { Image, View, type ImageSourcePropType } from 'react-native';

import { isShapeName, useArea, useColors, useTheme, type Area, type Shape, type ShapeName, type ShapeSource } from '../theme';

/** The built-in shapes, drawn by `npx charlie marks --builtin` as white on clear so each can take any colour. */
const BUILTIN: Record<ShapeName, ImageSourcePropType> = {
  pebble: require('../assets/marks/pebble.png'),
  capsule: require('../assets/marks/capsule.png'),
  drop: require('../assets/marks/drop.png'),
  moon: require('../assets/marks/moon.png'),
  scallop: require('../assets/marks/scallop.png'),
  arch: require('../assets/marks/arch.png'),
  squircle: require('../assets/marks/squircle.png'),
  leaf: require('../assets/marks/leaf.png'),
};

/** The image for a shape: one of the theme's `shapes` or a built-in one by name (the theme's wins), or an app's own PNG as it is. */
export function shapeImage(shape: ShapeSource, shapes: Record<string, ImageSourcePropType> = {}): ImageSourcePropType {
  if (typeof shape !== 'string') return shape;
  const own = shapes[shape];
  if (own !== undefined) return own;
  if (isShapeName(shape)) return BUILTIN[shape];
  // Like an unknown icon, an unknown shape should not take the whole screen down.
  if (typeof __DEV__ !== 'undefined' && __DEV__) console.warn(`charlie: there is no shape "${shape}". Add it to the theme's shapes, or use a built-in one.`);
  return BUILTIN.pebble;
}

function shapeId(shape: ShapeSource): string {
  return typeof shape === 'string' ? shape : 'custom';
}

/**
 * An area's shape, in the colour that reads on that area's block. It is decorative: the words beside it say what it is.
 * `shape` and `tint` override the area's own, for a shape drawn off its block or in another colour. `shape="dot"` draws a
 * plain dot, three fifths of `size` across, for a thing with no picture of its own.
 */
export function Mark({ area, shape, size = 20, tint, turn }: { area?: Area; shape?: Shape; size?: number; tint?: string; turn?: number }) {
  if (area) return <AreaMark area={area} shape={shape} size={size} tint={tint} turn={turn} />;
  return <Plain shape={shape ?? 'pebble'} size={size} tint={tint} turn={turn} />;
}

function AreaMark({ area, shape, size, tint, turn }: { area: Area; shape?: Shape; size: number; tint?: string; turn?: number }) {
  const look = useArea(area);
  return <Picture shape={shape ?? look.source} size={size} tint={tint ?? look.mark} turn={turn} />;
}

function Plain({ shape, size, tint, turn }: { shape: ShapeSource; size: number; tint?: string; turn?: number }) {
  const color = useColors();
  return <Picture shape={shape} size={size} tint={tint ?? color.muted} turn={turn} />;
}

function Picture({ shape, size, tint, turn }: { shape: ShapeSource; size: number; tint: string; turn?: number }) {
  const { shapes } = useTheme();
  if (shape === 'dot') {
    const d = Math.round(size * 0.6);
    return (
      <View testID="mark-dot" accessible={false} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: tint }} />
      </View>
    );
  }
  return (
    <Image testID={`mark-${shapeId(shape)}`} source={shapeImage(shape, shapes)} accessible={false} tintColor={tint}
      style={{ width: size, height: size, transform: turn ? [{ rotate: `${turn}deg` }] : undefined }} />
  );
}

/** An area's shape on a small rounded square of its block colour: the area's badge in a list row, a card title or a toast. */
export function MarkBadge({ area, shape, size = 32 }: { area: Area; shape?: Shape; size?: number }) {
  const { block } = useArea(area);
  return (
    <View testID={`badge-${area}`} style={{ width: size, height: size, borderRadius: size * 0.34, backgroundColor: block, alignItems: 'center', justifyContent: 'center' }}>
      <Mark area={area} shape={shape} size={Math.round(size * 0.58)} />
    </View>
  );
}
