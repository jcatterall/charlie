# Areas and shapes

An **area** is one kind of thing your app shows, such as watering or pruning in a gardening app.

<!-- example: marks -->

Each area has three parts:

| Part | What it is | Example |
|---|---|---|
| Block colour | The soft fill of its cards | a light blue |
| Mark colour | A strong tone of the same hue, for its shape drawn on the block; at least 3:1 against the block | a deep blue |
| Shape | A simple silhouette, so the area is never told apart by colour alone | a drop |

Screens only name the area: `<Block area="water">`, `toast({ area: 'water' })`, `<GroupRow area="water">`. The components work out the colours and the shape. So when you change an area's colour, every screen changes with it.

## Adding an area

1. Pick a swatch, or write your own light and dark colour pairs.
2. Pick a shape: a built-in one by name, or your own PNG.
3. Add the area to `createTheme`:

   ```ts
   createTheme({
     areas: {
       // …the areas you have
       compost: {
         shape: 'scallop',
         label: 'Compost',
         ...swatches.sand,
       },
     },
   });
   ```

4. Run [your contrast test](linting-and-testing.md#the-contrast-test). It checks the new area in light and dark: its text, its mark and its corner shape.

Nothing else needs to change.

### Choosing colours

Use a swatch when one suits. All 21 already pass the contrast checks:

<!-- example: swatches -->

For your own pair:

- **Light block**: a soft pastel, light enough that ink text reaches 4.5:1 on it.
- **Light mark**: the same hue, dark enough to reach 3:1 on the block.
- **Dark block**: deep and muted, never saturated, so it sits quietly on the dim page.
- **Dark mark**: the same hue, light and soft.
- **`soft`** (optional): a paler block, for a guess or a suggestion rather than a fact. If you leave it out, it is the block half way to the page colour.
- **`shape`** (optional): the large shape in the block's corner. If you leave it out, it is one step deeper than the block: towards the mark in light, towards the page in dark. The soft block uses the same one, and text has to read over it, so the contrast test checks it too.

Then let the contrast test decide. Never judge contrast by eye.

### Rules for areas

- **One colour and one shape per area.** An area never lends them to another area.
- **Text on a block is ink or muted**, never the mark colour. Inside a `Block`, `Text tone="muted"` picks the right muted colour by itself.
- **An area colour is never the accent.** Links and quiet buttons stay in the one accent colour.
- **An area name cannot clash with a colour token**, such as `ink`, or end in `Mark`. `createTheme` throws an error for such a name.

## Shapes

Charlie ships eight shapes: `pebble`, `capsule`, `drop`, `moon`, `scallop`, `arch`, `squircle` and `leaf`.

Any `shape` prop also takes `'dot'`: a plain round dot, for a thing with no picture of its own. For example, a task someone created without choosing an icon. A `Block` with `shape="dot"` leaves its corner empty rather than drawing a large dot there. An area itself always has a real shape.

Shapes are PNG masks, white on clear, that `Mark` tints when it draws them. They are not SVGs, because drawing SVGs needs a native library. Adding one would force a new native build and break over-the-air updates for every app that uses charlie.

### Rules for shapes

- **Readable at 18 points in a list row and at 200 points full screen.** Use a simple filled silhouette with no thin lines.
- **No faces or expressions**, and none of the obvious clichés of the app's subject.
- **Each area's shape differs** from the others that an app shows side by side.

### Drawing your own shape

Describe the shape as an SVG path in a 48 by 48 box, in a JSON file:

```json
{
  "basket": [
    "M8 20h32l-4 20a4 4 0 0 1-4 3H16a4 4 0 0 1-4-3z",
    "M16 20a8 8 0 0 1 16 0"
  ],
  "ring": {
    "add": ["M24 6a18 18 0 1 0 0.01 0z"],
    "cut": ["M24 16a8 8 0 1 0 0.01 0z"]
  }
}
```

A shape is one of these:

- one path,
- a list of paths joined together,
- `{ add, cut }`, to cut holes, as in `ring` above.

Then run:

```bash
npx charlie marks shapes.json --out assets/marks
```

It writes `basket.png`, `basket@2x.png` and `basket@3x.png`. There is nothing to install, because the drawing runs in plain Node. Name the shape in your theme's `shapes`, then use the name anywhere a shape goes:

```ts
createTheme({
  shapes: { basket: require('../assets/marks/basket.png') },
  areas: { harvest: { shape: 'basket', ...swatches.marmalade } },
});
```

Before shipping, check the shape at 18 and 200 points, in light and dark.
