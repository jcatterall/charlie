# Tokens

Look up the named colours, spacing, corners, type sizes and timings that every component uses.

Refer to them by name, such as `space.lg` or `color.muted`, because the values may change between versions.

## Colours

Read colours with `const color = useColors()` inside a component. Each name has a light and a dark value.

| Name | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#F4F3EE` | `#15121F` | The page |
| `surface` | `#FFFFFF` | `#1F1B2C` | Cards and list groups |
| `fill` | `#E9E7DF` | `#2C2740` | Quiet controls: secondary buttons, tracks |
| `line` | `#DDDACF` | `#3A3450` | Hairlines and outlines |
| `ink` | `#1E1A2E` | `#F3EEE6` | Main text |
| `muted` | `#4E4963` | `#B9B3CA` | Secondary text |
| `onBlockMuted` | `#38344B` | `#B9B3CA` | Secondary text on a block (picked by `Text` itself) |
| `subtle` | `#9793A6` | `#77718A` | Rules and quiet chevrons only, never text |
| `placeholder` | `#6E6A80` | `#9690A8` | The name inside an empty optional field: 4.5:1 on a card, because it is the field's only label |
| `outline` | `#7A7689` | `#807A93` | The edge of a control that is not chosen (field, chip, option tile, switch): 3:1 on a card and the page |
| `primary` / `onPrimary` | `#1E1A2E` / `#FFFFFF` | `#CFC8BA` / `#15121F` | The main button and its text. Dark is a dimmer cream than `ink`, so a wide button does not glare at night |
| `bar` / `onBar` | `#1E1A2E` / `#FFFFFF` | `#352F4D` / `#F3EEE6` | A bar floating over the page, such as a toast |
| `accent` | `#4B3FE4` | `#A99BFF` | Links, quiet buttons, "now" |
| `ok` | `#1B6E46` | `#86E0B4` | Success text |
| `okButton` / `onOkButton` | `#1B6E46` / `#FFFFFF` | `#1E4634` / `#86E0B4` | A confirming button |
| `warn` | `#9A4F0A` | `#F0A45D` | Caution text |
| `danger` | `#B42318` | `#FF8A7A` | Errors and deletes |
| `scrim` | 35% black | 60% black | The dimmed page behind a sheet |
| `shadow`, `press` | | | Shadows and Android press ripples |

Each area adds two more names: its block (`water`) and its mark (`waterMark`). `useArea(area)` also gives two more colours: `shape`, the tone of the corner shape (the area's own, or one step deeper than the block), and `wash`, the block most of the way to the page colour.

## Spacing

| Name | Points |
|---|---|
| `space.xxs` | 2 |
| `space.xs` | 4 |
| `space.sm` | 8 |
| `space.md` | 12 |
| `space.lg` | 16 |
| `space.xl` | 24 |
| `space.xxl` | 32 |

Pages have `lg` (16 points) of side padding and `lg` gaps between items.

## Corners

| Name | Points | Use |
|---|---|---|
| `radius.xs` | 4 | Chart bars |
| `radius.sm` | 12 | Small panels |
| `radius.md` | 20 | Rows, fields, tiles |
| `radius.lg` | 28 | Cards and blocks |
| `radius.sheet` | 34 | The top of a sheet |
| `radius.pill` | 999 | Buttons, chips, steppers |

These are the Soft Blocks values. A theme can change any of them with `createTheme({ radius })` (see [Theming](theming.md)). So a component reads them from `useTheme().radius`, not from this table.

## Shadows

`elevation` has three steps: `none`, `card` (a surface in the page) and `float` (something over the page, such as the toast). In Soft Blocks, cards are flat and only `float` has a shadow. A theme can give each step its own shadow with `createTheme({ elevation })`, so a component reads them from `useTheme().elevation`.

## Type

Use `Text` with a `variant`. Never set a font size or weight in a screen. The sizes below are the Soft Blocks scale, and a theme can change any step with `createTheme({ type })`.

<!-- example: text-variants -->

| Variant | Size / line | Face | Use |
|---|---|---|---|
| `title` | 32 / 36 | display 800 | A page's title |
| `heading` | 21 / 26 | display 700 | A sheet's or card's title |
| `body` | 17 / 23 | text 400 | Reading text (never smaller) |
| `bodyStrong` | 17 / 23 | text 600 | A row's title, a value |
| `secondary` | 15 / 20 | text 500 | A line under a title |
| `section` | 15 / 20 | text 600 | A section's name |
| `caption` | 13 / 18 | text 500 | Small labels |
| `axis` | 11 / 18 | text 500 | Chart axes only |
| `number` | 32 / 36 | display 800, fixed-width digits | A figure that changes |
| `timer` | 46 / 50 | display 800, fixed-width digits | A running timer |
| `display` | 88 / 88 | display 800, fixed-width digits | One figure filling the screen |

`TYPE_VARIANTS` lists the variant names, and `defaultType` is the scale above as data.

Every variant grows with the phone's text size. `CAPPED_VARIANTS` names the only two that an app may stop growing, with `maxFontSizeMultiplier`: `timer` and `display`. `Text` caps nothing by itself. Only `Header`'s title stops growing, at twice its size.

For a component that cannot use `Text`:

- `textStyle(variant, weight?, fonts?, type?)` gives the style `Text` uses.
- `italicStyle(variant, weight?, fonts?, type?)` gives the style of italic words in that line: the italic file when the text face has one, otherwise a slant.

`defaultFonts` names the Soft Blocks files: Bricolage Grotesque for display, and Figtree and Figtree Italic for text.

`weight` changes the weight within the variant's typeface: `<Text weight="700">`. `tone` picks the colour: `ink`, `muted`, `subtle`, `accent`, `ok`, `warn`, `danger`, `onPrimary` or `onBar`.

```tsx
<Text variant="heading">Tomatoes</Text>
<Text variant="secondary" tone="muted">
  Greenhouse · Sown 4 Mar
</Text>
<Text variant="number">12</Text>
```

## Size and touch

| Name | Value | Use |
|---|---|---|
| `touch` | 48 | The least tappable size. A smaller control uses `hitSlop` to reach it. |
| `controlSize` | 40 | Icon buttons and chips (with `hitSlop` to 48) |
| `rowHeight` | 52 | A list row or wide button |

## Motion

| Name | Value | Use |
|---|---|---|
| `spring.press` | 180 ms, no overshoot | A control coming back after a press |
| `spring.move` | 280 ms, no overshoot | Something changing place |
| `spring.arrive` | 450 ms, `SETTLE` | Something new, such as a toast |
| `SETTLE` | 0.78 | The damping ratio of an arrival: one small overshoot, never a bounce |
| `duration.pressIn` | 90 ms | A control giving way under a finger |
| `duration.leave` | 160 ms | Something going away |
| `duration.quick` | 180 ms | A save, a chip, something fading in |
| `duration.sheet` | 280 ms | A sheet or tab change |
| `duration.fade` | 700 ms | A once-a-day colour change, with no movement |
| `pressFade` | `slight` 0.85, `light` 0.8, `medium` 0.7, `strong` 0.6, `strongest` 0.5 | How far a control fades while pressed: large surfaces least, text links most |

See [Motion](motion.md).
