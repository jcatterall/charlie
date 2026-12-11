# Areas and shapes

An **area** is one kind of thing your app tracks or shows, such as watering or pruning in a gardening app. Each area has exactly three things:

| Part | What it is | Example |
|---|---|---|
| Block colour | The soft fill of its cards | a light blue |
| Mark colour | A strong tone of the same hue, for its shape drawn on the block; at least 3:1 against it | a deep blue |
| Shape | A simple silhouette, so the area is never told apart by colour alone | a drop |

Screens only ever name the area: `<Block area="water">`, `toast({ area: 'water' })`, `<GroupRow area="water">`. Components work out the colours and the shape, so changing an area's colour reaches every screen at once.

<!-- example: marks -->

## Adding an area

1. Pick a swatch, or write your own light and dark pairs.
2. Pick a shape: a built-in one by name, or your own PNG.
3. Add it to `createTheme`:

   ```ts
   compost: { shape: 'scallop', label: 'Compost', ...swatches.sand },
   ```

4. Run your contrast test. `checkThemeContrast(theme)` checks the new area in light and dark: ink and muted text on its block and over its corner shape, its paler `soft` block, its mark against the block, and its mark on the page, cards and quiet fills, where charts and timelines draw it.

That is all. Nothing else needs to change.

### Choosing colours

Use a swatch when one suits. All 21 already pass:

<!-- example: swatches -->

For your own pair:

- **Light block**: a soft pastel, light enough that ink text reaches 4.5:1 on it.
- **Light mark**: the same hue, dark enough to reach 3:1 on the block.
- **Dark block**: deep and muted, never saturated, so it sits quietly on the dim page.
- **Dark mark**: the same hue, light and soft.
- **soft** (optional): a paler block for a guess or a suggestion rather than a fact. Left out, it is the block half way to the page.

Then let the test decide. Never judge contrast by eye.

### Rules for areas

- **One colour and one shape per area**, and an area never lends them to another.
- **Text on a block is ink or muted**, never the mark colour. `Text tone="muted"` picks the right muted colour inside a `Block` by itself.
- **An area colour is never the accent.** Links and quiet buttons stay in the one accent colour.
- **An area name cannot clash with a colour token**, such as `ink`, or end in `Mark`. `createTheme` refuses it.

## Shapes

Charlie ships eight shapes: `pebble`, `capsule`, `drop`, `moon`, `scallop`, `arch`, `squircle` and `leaf`.

Any `shape` prop also takes `'dot'`: a plain round dot, for a thing given no picture of its own, such as an activity someone made with no icon. A `Block` with `shape="dot"` leaves its corner empty rather than drawing a large dot there. An area itself always has a real shape.

Shapes are PNG masks, white on clear, that `Mark` tints at runtime. They are not SVGs, because an SVG renderer is a native library: adding one needs a new native build, which breaks over-the-air updates for every app that uses charlie.

### Rules for shapes

- **Readable at 18 points in a list row and at 200 points full screen.** A simple filled silhouette, no thin lines.
- **No faces or expressions**, and none of the obvious clichés of the app's category.
- **Each area's shape differs** from the others an app shows side by side.

### Drawing your own shape

Describe the shape as an SVG path in a 48 by 48 box, in a JSON file:

```json
{
  "basket": "M8 20h32l-4 20a4 4 0 0 1-4 3H16a4 4 0 0 1-4-3zM16 20a8 8 0 0 1 16 0",
  "ring": { "add": ["M24 6a18 18 0 1 0 0.01 0z"], "cut": ["M24 16a8 8 0 1 0 0.01 0z"] }
}
```

A shape is one path, a list of paths joined together, or `{ add, cut }` to cut holes. Then run:

```bash
npx charlie marks shapes.json --out assets/marks
```

It writes `basket.png`, `basket@2x.png` and `basket@3x.png`, with nothing to install: the drawing runs in plain Node. Name it in your theme's `shapes`, then use the name anywhere a shape goes:

```ts
createTheme({
  shapes: { basket: require('../assets/marks/basket.png') },
  areas: { harvest: { shape: 'basket', ...swatches.marmalade } },
});
```

Check it at 18 and 200 points, in light and dark, before shipping.
