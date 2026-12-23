import type { ReactNode } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { View } from 'react-native';

import { controlSize, space, touch, useArea, useColors, useTheme, type Area, type Shape } from '../theme';
import { Mark } from './Mark';
import { AnimatedPressable, usePress } from './press';
import { Icon } from './primitives';

/** A shape by its name: a built-in one, one of the theme's own, or `dot`. */
export type NamedShape = Exclude<Shape, ImageSourcePropType>;

const SWATCH = controlSize + 4;
const SHAPE_TILE = 52;

function Choices({ children }: { children: ReactNode }) {
  return <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>{children}</View>;
}

/** What makes a tile or swatch one radio button of a group, on a phone and on the web. */
const radio = (name: string, chosen: boolean) =>
  ({ accessibilityRole: 'radio', accessibilityLabel: name, accessibilityState: { selected: chosen, checked: chosen }, 'aria-checked': chosen }) as const;

/**
 * A choice of colour for a thing the person makes, as a round swatch of each area's block. The chosen one has an ink ring and
 * a tick, so the choice is never shown by colour alone. Each option is an area and its name in words: "Blue".
 */
export function AreaPicker<T extends Area>({ options, value, onChange }: { options: [T, string][]; value: T; onChange: (area: T) => void }) {
  return <Choices>{options.map(([area, name]) => <Swatch key={area} area={area} name={name} chosen={area === value} onPress={() => onChange(area)} />)}</Choices>;
}

function Swatch({ area, name, chosen, onPress }: { area: Area; name: string; chosen: boolean; onPress: () => void }) {
  const color = useColors();
  const { block, mark } = useArea(area);
  const { style: pressed, ...press } = usePress();
  return (
    <AnimatedPressable {...press} {...radio(name, chosen)} testID={`swatch-${area}`} onPress={onPress} hitSlop={(touch - SWATCH) / 2}
      style={[{ width: SWATCH, height: SWATCH, borderRadius: SWATCH / 2, backgroundColor: block, alignItems: 'center', justifyContent: 'center',
        borderWidth: chosen ? 3 : 1, borderColor: chosen ? color.ink : color.outline }, pressed]}>
      {chosen ? <Icon name="check" size={20} tint={mark} /> : null}
    </AnimatedPressable>
  );
}

/**
 * A choice of picture for a thing the person makes, as a tile for each shape. The chosen tile takes the colours of `area` and
 * an ink outline, so it shows the thing as it will look; the rest are plain. Each option is a shape's name and what it is in
 * words: "Drop".
 */
export function ShapePicker<T extends NamedShape>({ options, value, area, onChange }: {
  options: [T, string][]; value: T;
  /** The colours of the chosen tile: the area picked in an `AreaPicker` beside it. */
  area: Area;
  onChange: (shape: T) => void;
}) {
  return <Choices>{options.map(([shape, name]) => <ShapeTile key={shape} shape={shape} name={name} area={area} chosen={shape === value} onPress={() => onChange(shape)} />)}</Choices>;
}

function ShapeTile({ shape, name, area, chosen, onPress }: { shape: NamedShape; name: string; area: Area; chosen: boolean; onPress: () => void }) {
  const { radius } = useTheme();
  const color = useColors();
  const { block, mark } = useArea(area);
  const { style: pressed, ...press } = usePress();
  return (
    <AnimatedPressable {...press} {...radio(name, chosen)} testID={`shape-${shape}`} onPress={onPress}
      style={[{ width: SHAPE_TILE, height: SHAPE_TILE, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center',
        backgroundColor: chosen ? block : color.surface, borderWidth: chosen ? 2 : 1, borderColor: chosen ? color.ink : color.outline }, pressed]}>
      <Mark shape={shape} size={28} tint={chosen ? mark : color.muted} />
    </AnimatedPressable>
  );
}
