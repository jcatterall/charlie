# Colour

Pick the right colour for each job on a screen: which colour role to use, and how to make sure colour is never the only signal.

Every colour in charlie has one job, called its role. A screen never picks a colour value. It names a role, and the theme supplies the value in light and dark. The values are in [Tokens](tokens.md). To choose your app's own, see [Theming](theming.md).

## The roles

| Role | Tokens | Job |
|---|---|---|
| Ground | `bg`, `surface`, `fill`, `line` | The page, cards on it, quiet controls, hairlines |
| Text | `ink`, `muted`, `onBlockMuted` | Reading text and secondary text; `onBlockMuted` is muted text on a block, picked by `Text` itself. Nothing else is for reading |
| A field's name | `placeholder` | The name inside an empty optional field, its only label, so it reaches 4.5:1 on a card |
| An edge | `outline` | The edge of a control not chosen: a field, chip, option tile, radio ring or switch track. 3:1 on a card and the page |
| Decoration | `subtle` | Rules and quiet chevrons only: it does not reach 4.5:1 |
| The main action | `primary`, `onPrimary` | The one filled button on a screen, and a chosen chip, segment or day on a page (`useChosen`). On a sheet with an area, a chosen one takes the area's block with an ink outline instead |
| A raised control | `useRaised()` | A button on a block, or on a `fill` panel or track. `surface` on light; a 16% veil of ink on dark, where `surface` would look like a hole |
| A floating bar | `bar`, `onBar` | A bar over the page, such as a toast. Dark on light; a dim raised surface on dark |
| The accent | `accent` | Links, quiet buttons and "now" markers. One accent, and nothing else stands in for it |
| An area | `<area>`, `<area>Mark` | Which kind of thing this is: its block and the shape drawn on it |
| Status | `ok`, `warn`, `danger` | A confirming button, a caution, an error or delete. Always with words or a symbol |

## Colour says which, never how well

An area's colour says which kind of thing something is. It never says whether a figure is good or bad. Two fewer waterings than last week is a fact, not a failure.

- **A comparison is muted text**, with an arrow that only says which way it moved.
- **A meter's bar is one colour** under, at and past its goal.
- **Something overdue is marked by a shape and a plain fact**, never by red.
- **`danger` is for errors and deletes**, `warn` for a caution about the app. Neither is for a person's own figures.

```tsx
<FigureCard title="Waterings" value="2" comparison="Was 5" direction="down" area="water" />
```

<!-- example: do-dont-figure -->

**Do** let the person decide what a change means. **Don't** turn a low figure red or a high one green.

## Colour never works alone

About 1 man in 12 cannot tell some colours apart, and in bright sun nobody can. So whatever a colour says, something else says it too.

| What | Besides colour |
|---|---|
| An area | Its shape, and its name in words |
| A chosen chip, tile, segment or day | A fill and an outline, bolder text, a tick; announced as selected |
| A running or special state on a block | An ink outline and a word |
| A chart series | The area's shape in the legend, and a spoken sentence per bar |
| An expected span, an unfinished bar | A dashed outline |
| A notice's tone | Its symbol and a spoken word |
| An error | Its words: "Could not save" |

<!-- example: do-dont-colour -->

## Areas

An area is one kind of thing the app shows. It keeps its colour and shape everywhere and never lends them to another kind.

- **Screens name the area and nothing else**: `<Block area="water">`, `toast({ area: 'water' })`. Never pass a colour for an area.
- **Blocks are for things you tap or glance at.** Charts and dense content go on a plain `Card`, with the area's `MarkBadge` beside the title, and draw in the area's mark colour.
- **Text on a block is `ink` or `muted`**, never the mark colour. `Text tone="muted"` picks the right grey on a block by itself.
- **A paler block is a guess.** `soft` marks something estimated, such as the next watering. A guess is never drawn larger or stronger than a fact.
- **Amounts of one thing are steps of one hue**, each at least 3:1 from the next. For example, light, medium and heavy rain are three blues. Different hues are for different kinds of thing.

```tsx
<Block area="water" onPress={open} label="Water, 2h ago" hint="Opens watering">
  <BlockTitle area="water" title="Water" />
  <Text variant="heading">2h ago</Text>
  <Text variant="secondary" tone="muted">3 times today</Text>
</Block>
```

## Light and dark

- **Every colour exists in both schemes under one name.** Read colours with `useColors()` inside the component. A colour kept outside a component keeps its light value, even in dark mode.
- **Dark is dim, never black**, so the screen does not glare in a dark room.
- **Never assume the page is light**: no black text, white card or fixed shadow written by hand.
- **Contrast is tested, not judged by eye.** `checkThemeContrast(theme)` checks text at 4.5:1 and shapes at 3:1 for every pair a theme can make, including each area's mark on the page, cards and chart tracks.

```ts
test('theme contrast', () => expect(checkThemeContrast(theme)).toEqual([]));
```

**Do** check every change in both schemes. **Don't** add a second accent, or a colour that exists in only one scheme.
