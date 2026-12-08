// Compiled, never run: proves an app's registered theme types every `area` prop with its own names.
import { Block, createTheme, MarkBadge, swatches, useArea, useColors, type Area } from '../src';

export const theme = createTheme({
  areas: {
    water: { shape: 'drop', ...swatches.milk },
    prune: { shape: 'leaf', ...swatches.pea },
  },
});

declare module '../src' {
  interface Register {
    theme: typeof theme;
  }
}

const ok: Area = 'water';
// @ts-expect-error: not one of this app's areas.
const wrong: Area = 'milk';

export function Screen() {
  const color = useColors();
  const blue: string = color.water;
  const deep: string = color.pruneMark;
  // @ts-expect-error: no such colour once the theme is registered.
  const none: string = color.milk;
  const look = useArea('prune');
  return (
    <>
      <Block area="water"><MarkBadge area="prune" /></Block>
      {/* @ts-expect-error: not one of this app's areas. */}
      <Block area="compost"><MarkBadge area="water" /></Block>
      {String([ok, wrong, blue, deep, none, look.block])}
    </>
  );
}

// A theme's own shapes are typed by name.
export const withShapes = createTheme({
  shapes: { kettle: 1 },
  areas: { tea: { shape: 'kettle', ...swatches.sand } },
});
// @ts-expect-error: 'teapot' is not one of the theme's shapes.
createTheme({ shapes: { kettle: 1 }, areas: { tea: { shape: 'teapot', ...swatches.sand } } });
