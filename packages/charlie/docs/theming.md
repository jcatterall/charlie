# Theming

Make charlie your own: name the kinds of thing your app shows, and give each a colour and a shape.

```tsx
import {
  createTheme,
  swatches,
  ThemeProvider,
} from '@jcatterall/charlie';

export const theme = createTheme({
  name: 'Gardening',
  areas: {
    water: { shape: 'drop', label: 'Watering', ...swatches.milk },
    prune: { shape: 'leaf', label: 'Pruning', ...swatches.pea },
  },
});

<ThemeProvider theme={theme}>{app}</ThemeProvider>
```

<!-- example: swatches -->

Pick from the 21 swatches above, and your theme is done. The rest is for when you want more.

## Areas

An area is one kind of thing your app shows. It has a light and a dark colour pair, and a shape:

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

Each area needs a `block` and a `mark`, in both `light` and `dark`: `createTheme` throws when one is missing. Two more colours are optional:

| Colour | What it is | Left out |
|---|---|---|
| `soft` | A paler block, for a guess rather than a fact | The block, half way to the page |
| `shape` | The large shape in a block's corner | One step deeper than the block |

`shapes` names your own PNG shapes, for areas and every `shape` prop: `<Mark shape="basket" />`. Its test ID is then `mark-basket`.

- A shape named after a built-in one, such as `leaf`, replaces it everywhere in your app.
- You can pass a PNG straight to `shape`, but its test ID is then `mark-custom`.

[Areas and shapes](areas-and-shapes.md) helps you choose colours and draw a shape.

## Registering the theme for types

Add this once, next to your theme:

```ts
declare module '@jcatterall/charlie' {
  interface Register {
    theme: typeof theme;
  }
}
```

Now every `area` prop, `useArea()` and `useColors()` know your area names. `useColors().water` is the water block colour, and `useColors().waterMark` its mark colour.

## Brand: neutrals, accent and typefaces

Leave `brand` out for the Soft Blocks look, or override only what differs:

```ts
createTheme({
  areas,
  brand: {
    light: { accent: '#2F6B3A', bg: '#F3F5EF' },
    dark: { accent: '#9FD8A6' },
    fonts: {
      display: {
        '700': 'Fraunces_700Bold',
        '800': 'Fraunces_800ExtraBold',
      },
      text: {
        '400': 'Inter_400Regular',
        '500': 'Inter_500Medium',
        '600': 'Inter_600SemiBold',
        '700': 'Inter_700Bold',
      },
    },
  },
});
```

[Tokens](tokens.md) lists the neutral names. `checkThemeContrast` checks every override. In development, `ThemeProvider` also warns once in the console.

### Fonts

Each weight is its own font file, and `Text` picks the file for the weight.

- **Never set `fontWeight`.** Android then draws a fake bold on top of a bold file.
- **A missing weight falls back** to the nearest one the face has.
- **Load your own files** with `useFonts`, in place of charlie's `fontFiles`.
- **`fonts.italic` is for the italic parts of `RichText`**, one file for each weight. Swap `fonts` without it, and italics are the upright file slanted.

A face can also be `'system'`: San Francisco on iPhone, Roboto on Android. It has no files, so here alone `textStyle` sets `fontWeight`:

```ts
createTheme({
  areas,
  brand: {
    fonts: {
      display: { '600': 'Fraunces_600SemiBold' },
      text: 'system',
    },
  },
});
```

## Type scale, corners and shadows

You can change sizes as well as colours. Anything left out keeps its Soft Blocks value:

```ts
createTheme({
  areas,
  // Any step, and any part of a step: here a larger body and
  // a semibold title.
  type: {
    body: { fontSize: 18, lineHeight: 26 },
    title: { weight: '600', fontSize: 30, lineHeight: 36 },
  },
  // By the names in Tokens: `lg` is a card or block, `sheet`
  // the top of a sheet.
  radius: { lg: 20, sheet: 30 },
  // React Native styles; `boxShadow` takes a CSS shadow.
  elevation: {
    card: { boxShadow: '0 1px 3px rgb(0 0 0 / 0.08)' },
    float: { boxShadow: '0 8px 24px rgb(0 0 0 / 0.18)' },
  },
});
```

- **`type`**: its steps are the `Text` variants. `Text` and `textStyle(variant, weight, theme.fonts, theme.type)` read the theme's scale. Keep body text at 17 points or more.
- **`radius`** reaches every component that draws a corner: `pill: 12` squares off every button and chip.
- **`elevation`** has three steps:
  - `none` is flat.
  - `card` is a surface in the page. A `Card` uses it unless given `elevation="none"`. Soft Blocks leaves it empty.
  - `float` is something over the page, such as the toast. Soft Blocks gives it a soft shadow.

  Leave `shadowColor` out of a step. Components take the palette's `shadow`, so it follows the scheme.

`createTheme` throws an error naming any variant or radius that does not exist, or size that is not a number of points.

## Light and dark

`ThemeProvider` follows the phone. `scheme="dark"` or `scheme="light"` forces one, for example from a setting. The whole app changes at once.

**A provider inside another keeps the outer one's scheme**, so part of a page can have its own theme and still go dark with the app. Pass `scheme` to give that part its own, or `scheme="system"` to follow the phone:

```tsx
<ThemeProvider theme={theme} scheme={setting}>
  <Plants />
  {/* light or dark, as `setting` says */}
  <ThemeProvider theme={shopTheme}><Shop /></ThemeProvider>
</ThemeProvider>
```

Add every new colour to both schemes. Never assume a light background: no hand-written black text, white card or fixed shadow.

## Writing your own component

A component of your own reads everything from the theme, inside its body:

```tsx
function Badge({ area, label }: { area: Area; label: string }) {
  const { radius } = useTheme();
  const { block } = useArea(area);
  return (
    <View
      style={{
        backgroundColor: block,
        borderRadius: radius.pill,
        paddingHorizontal: space.sm,
      }}>
      <Text variant="caption" tone="ink">
        {label}
      </Text>
    </View>
  );
}
```

Would it help another app too? Add it to charlie instead, with a test and a docs page.

## Web pages that switch without a flash

A server does not know the visitor's scheme, so colours chosen in JavaScript can flash light before dark. Use CSS variables, and let CSS switch them:

```tsx
const water = { block: 'var(--water)', mark: 'var(--water-mark)' };

// Becomes color-mix(…), worked out by the browser.
mix('var(--water)', 'var(--page)', 0.5);
```

`createTheme` takes only `#RRGGBB`. So make the theme with hex values, then swap in the variables, as this site does in [`siteTheme.ts`](https://github.com/jcatterall/charlie/blob/main/apps/docs/src/site/siteTheme.ts). Run `checkThemeContrast` on the hex version: it cannot read a variable.

## Reference

Everything the theme part of the package exports.

```text
createTheme({ … })   only `areas` is required
   ├─ name       the theme's name
   ├─ areas      kinds of thing: block, mark and shape
   ├─ shapes     your own PNG shapes, by name
   ├─ brand      neutrals, accent and typefaces
   ├─ type       steps of the type scale to change
   ├─ radius     corner radii to change
   └─ elevation  shadows for cards and floating things
        │
ThemeProvider theme={theme} scheme="system" | "light" | "dark"
        │
useColors()   the colours for the current scheme
useArea(a)    one area's colours and its shape
useTheme()    the whole theme, with its area list and fonts
```

**Making and giving a theme**

| Export | What it is |
|---|---|
| `createTheme(options)` | Builds a `Theme` from `areas` and the optional `name`, `shapes`, `brand`, `type`, `radius` and `elevation`. |
| `defaultTheme` | The Soft Blocks theme, used when there is no `ThemeProvider`, and in the docs. Its eight areas are named after their swatches. |
| `ThemeProvider` | Gives the theme to everything below it. `scheme` is `'system'`, `'light'` or `'dark'`. Left out, it is the scheme of the provider around it, or the phone's. |
| `Register` | The interface you extend once so `Area` and `Shape` know your theme's names (see above). |
| `swatches`, `SwatchName` | The 21 ready-made colour pairs, and their names. |
| `lightNeutrals`, `darkNeutrals` | The Soft Blocks neutrals for each scheme, as listed in [Tokens](tokens.md). |

**Reading the theme in a component**

| Export | What it gives |
|---|---|
| `useColors()` | The `Palette` for the current scheme: every neutral, and each area's block (`water`) and mark (`waterMark`). |
| `useArea(area, soft?)` | An `AreaLook`: `block`, `mark`, `shape` (the deeper corner tone), `wash` and `source` (the picture). `soft` gives the paler block for a guess. |
| `useOptionalArea(area, soft?)` | The same, for an area that may be missing: `null` when it is. |
| `useTheme()` | The whole `Theme`: `areaNames`, `palettes`, `neutrals`, `fonts`, `type`, `radius`, `elevation`, `shapes`. |
| `useScheme()` | `'light'` or `'dark'`: the forced scheme, or the phone's. |
| `SheetArea` | A context holding the area of the sheet or form around a component (set by `Screen area`), or `null`. Chosen chips and stepper tracks read it. |
| `OnBlock` | A context that is `true` inside a block of colour, so `Text` picks `onBlockMuted` for muted text. Set it for a coloured surface of your own. |

**Working outside a component**

| Export | What it does |
|---|---|
| `areaLook(theme, scheme, area, soft?)` | What `useArea` returns, for code with no hooks, such as a widget or a test. |
| `softBlock(colours, bg)` | The paler block: the area's own `soft`, or the block half way to `bg`. |
| `mix(a, b, share)` | A colour `share` of the way from `a` to `b`, both `#RRGGBB`. For steps of one hue that must each stay visible. On the web either may be a CSS `var(...)`, and the browser does the mixing. |
| `isShapeName(value)` | True for one of the eight built-in shape names. `SHAPE_NAMES` lists them. |
| `checkThemeContrast(theme)` | One sentence for each failing pair, in light and dark; an empty list passes. See [Linting and testing](linting-and-testing.md). |
| `contrast(a, b)`, `luminance(hex)` | The WCAG contrast ratio (1 to 21) and relative luminance, for a check of your own. |
| `TEXT_CONTRAST`, `SHAPE_CONTRAST` | 4.5 and 3: the lowest ratio for text, and for shapes, outlines and chosen controls. |

**Types**

| Type | What it describes |
|---|---|
| `Theme<A, S>` | A built theme with area names `A` and own shape names `S`. |
| `RegisteredTheme` | Your registered theme's type, or `defaultTheme`'s when none is registered. |
| `Area` | The registered theme's area names. |
| `Shape` | What a `shape` prop takes: a built-in name, one of your `shapes`, `'dot'` or a PNG. |
| `ShapeName`, `CustomShape`, `ShapeSource` | The built-in names; your theme's own shape names; any shape at run time (a name or a PNG). |
| `AreaSpec`, `AreaColours`, `Swatch` | One area as given to `createTheme`; one scheme's `block` and `mark`, and optional `soft` and `shape`; a light and dark pair. |
| `AreaLook` | What `useArea` returns. |
| `Palette`, `Neutrals`, `NeutralName` | One scheme's colours; the neutrals alone; a neutral's name. |
| `Brand`, `Scheme` | What `brand` may change (`light`, `dark`, `fonts`); `'light' \| 'dark'`. |
| `Fonts`, `Face`, `Weight`, `TextWeight` | The `display`, `text` and optional `italic` faces; one face (files by weight, or `'system'`); `'400'` to `'800'`; the same without `'800'`. |
| `TypeSpec`, `TypeScale`, `TypeOverrides`, `TypeVariant` | One step of the scale; the whole scale; what `type` may change; a variant's name. |
| `Radii`, `Elevation`, `ElevationName`, `Space`, `Tone` | The corner radii; the shadow for each step; `'none' \| 'card' \| 'float'`; a spacing name; a `Text` colour. |
