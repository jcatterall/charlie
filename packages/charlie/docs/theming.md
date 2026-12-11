# Theming

A theme is your app's areas plus, optionally, its own brand. You make one with `createTheme` and give it to the app with `ThemeProvider`.

```text
createTheme({ name, areas, brand?, type?, radius?, elevation? })
   ├─ areas      your kinds of thing: block colour, mark colour, shape (required)
   ├─ brand      neutrals, accent and typefaces (optional; left out = Soft Blocks)
   ├─ type       steps of the type scale to change (optional)
   ├─ radius     corner radii to change (optional)
   └─ elevation  shadows for cards and floating things (optional)
        │
ThemeProvider theme={theme} scheme="system" | "light" | "dark"
        │
useColors()   the colours for the current scheme
useArea(a)    one area's block, mark, corner-shape colour, wash and shape
useTheme()    the whole theme, for components that need the area list or fonts
```

## Areas

An area is one kind of thing your app tracks or shows. It needs a light and a dark colour pair and a shape:

```ts
createTheme({
  shapes: { basket: require('../assets/marks/basket.png') },
  areas: {
    water: { shape: 'drop', label: 'Watering', ...swatches.milk },
    harvest: {
      shape: 'basket',
      label: 'Harvest',
      light: { block: '#FFD9A8', mark: '#9A4F0A' },
      dark: { block: '#4D3410', mark: '#FFC46B' },
    },
  },
});
```

`shapes` names your own PNG shapes once. Areas and every `shape` prop can then use them by name, as `<Mark shape="basket" />`, and their test IDs carry the name, as `mark-basket`. A shape with a built-in shape's name, such as `leaf`, replaces the built-in one throughout your app. You can also pass a PNG straight to `shape`, but then its test ID is `mark-custom`.

See [Areas and shapes](areas-and-shapes.md) for choosing colours and drawing a shape of your own.

## Registering the theme for types

Add this once, next to your theme:

```ts
declare module '@jcatterall/charlie' {
  interface Register {
    theme: typeof theme;
  }
}
```

After that every `area` prop, `useArea()` and `useColors()` know your area names. `useColors().water` is the water block colour and `useColors().waterMark` its mark colour.

## Brand: neutrals, accent and typefaces

Leave `brand` out to look exactly like Soft Blocks. To make an app its own, override only what differs:

```ts
createTheme({
  areas,
  brand: {
    light: { accent: '#2F6B3A', bg: '#F3F5EF' },
    dark: { accent: '#9FD8A6' },
    fonts: {
      display: { '700': 'Fraunces_700Bold', '800': 'Fraunces_800ExtraBold' },
      text: { '400': 'Inter_400Regular', '500': 'Inter_500Medium', '600': 'Inter_600SemiBold', '700': 'Inter_700Bold' },
    },
  },
});
```

The neutral names are listed in [Tokens](tokens.md). Every override is still checked by `checkThemeContrast`, and in development `ThemeProvider` warns once in the console if any pair fails.

Fonts are named by file: each weight is its own font file, and `Text` picks the file for the weight. Never set `fontWeight`, because Android then draws a fake bold over a bold file. If a face lacks a weight, the nearest one it has is used. Load your own files with `useFonts` in place of charlie's `fontFiles`.

`fonts.italic` is the text face's italic, a file for each weight, used for the italic runs of `RichText` such as a botanical name. Charlie's default is Figtree Italic. A brand that swaps `fonts` and leaves `italic` out gets the upright file slanted, so give it the new face's italic files if it has them.

A face can also be `'system'`, the phone's own (San Francisco on iPhone, Roboto on Android). It has no files to name, so `textStyle` sets `fontWeight` for it, and only for it:

```ts
brand: { fonts: { display: { '600': 'Fraunces_600SemiBold' }, text: 'system' } }
```

## Type scale, corners and shadows

An app whose look is not Soft Blocks can change the sizes as well as the colours. Each is optional, and anything left out keeps the Soft Blocks value:

```ts
createTheme({
  areas,
  // Any step, and any part of a step: here a larger body and a semibold title.
  type: { body: { fontSize: 18, lineHeight: 26 }, title: { weight: '600', fontSize: 30, lineHeight: 36 } },
  // By the names in Tokens: `lg` is a card or block, `sheet` the top of a sheet.
  radius: { lg: 20, sheet: 30 },
  // React Native styles; `boxShadow` takes a CSS shadow.
  elevation: { card: { boxShadow: '0 1px 3px rgb(0 0 0 / 0.08)' }, float: { boxShadow: '0 8px 24px rgb(0 0 0 / 0.18)' } },
});
```

- **`type`** steps are the `Text` variants. `Text` and `textStyle(variant, weight, theme.fonts, theme.type)` read the theme's scale. Keep body text at 17 points or more.
- **`radius`** reaches every component that draws a corner, so a theme's `pill: 12` squares off every button and chip.
- **`elevation`** has three steps. `none` is flat. `card` is a surface in the page: a `Card` uses it unless given `elevation="none"`, and Soft Blocks leaves it empty. `float` is something over the page, such as the toast; Soft Blocks gives it a soft shadow. Leave `shadowColor` out of a step: components take the palette's `shadow`, so it follows the scheme.

`createTheme` throws on a variant or radius that does not exist and on a size that is not a number of points, naming the one that is wrong.

## Light and dark

`ThemeProvider` follows the phone. `scheme="dark"` or `scheme="light"` forces one, for example from a setting. Every component reads colours through `useColors()` inside its body, so the whole app changes at once.

When you add a colour, add it to both schemes. Never assume the background is light: no black text, white card or fixed shadow written by hand.

## Writing your own component

A component inside your app's own UI layer, or a new one for charlie, reads everything from the theme:

```tsx
function Badge({ area, label }: { area: Area; label: string }) {
  const color = useColors();
  const { block } = useArea(area);
  return (
    <View style={{ backgroundColor: block, borderRadius: radius.pill, paddingHorizontal: space.sm }}>
      <Text variant="caption" style={{ color: color.ink }}>{label}</Text>
    </View>
  );
}
```

If it would help another app too, add it to charlie instead, with a test and a docs page.
