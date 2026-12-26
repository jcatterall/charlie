# Design language

Decide what goes on a screen, then find the guide for each part.

Charlie makes calm phone apps: quick with one thumb, and the same on every screen.

## One screen, every rule

It saves at once and offers Undo. Its figure has last week's beside it. Its button says what it does. Try watering something.

<!-- example: one-screen -->

```tsx
import {
  Button,
  FigureCard,
  GroupRow,
  Header,
  ListGroup,
  Screen,
  Section,
  useToast,
} from '@jcatterall/charlie';

export default function Watering() {
  const toast = useToast();
  const { week, plants, water, unwater } = useWatering();

  async function waterNow(plant: Plant) {
    // Save first.
    const entry = await water(plant.id);
    // Say what happened, and offer Undo.
    toast({
      message: `${plant.name} watered`,
      area: 'water',
      undo: () => unwater(entry.id),
    });
  }

  return (
    <Screen tabs>
      <Header
        title="Watering"
        right={<Button label="Add" size="sm" onPress={addPlant} />}
      />
      <FigureCard
        title="This week"
        value={String(week.count)}
        comparison={`Was ${week.before}`}
        direction={week.direction}
        area="water"
      />
      <Section title="Due today">
        <ListGroup>
          {plants.map((p) => (
            <GroupRow
              key={p.id}
              title={p.name}
              area="water"
              label={`Water ${p.name}`}
              chevron={false}
              onPress={() => waterNow(p)}
            />
          ))}
        </ListGroup>
      </Section>
    </Screen>
  );
}
```

## Who it is for

Picture someone with one hand free, in poor light, thinking about something else. They want to do one thing and put the phone down. When no rule fits, ask what they need:

- **One thumb reaches everything that matters.** The main action is large, at the bottom.
- **The common case is open, tap, save.** Defaults fill in the rest.
- **Mistakes are undone afterwards**, never prevented with a question.
- **The screen is calm.** Plain words, one colour and shape for each kind of thing, no judging.

## The essence

Few things on a screen, each large, and nothing that asks to be read. Check these twelve rules from a screenshot, and cite them by number: "essence 8".

### What goes on a screen

1. **Few things on a screen, each large.** First comes a title, up to three blocks, at most one control for the view, and the start of one list.

   *Check:* six kinds of thing above the fold is too many.

2. **A big title with at most one action pill.** `Header` takes it as `right`: "Add", or "More" on a page about one thing. The subtitle is a line of facts: "37 plants · 7 places".

   *Check:* a second control beside the title fails.

3. **A few blocks to glance at or tap, then one list.** A `Block` holds a label, one large figure and a muted line: "To do", "4 jobs", "About 2 h". The list is a `ListGroup` or `Timeline`, in sections if needed. No card sits inside a card.

   *Check:* one figure a block (two make a table), one kind of row a page.

4. **A dashed button under a list adds to it or shows the rest.** Use `MoreButton` when the page has several lists, or the header's pill adds something else. With just one list, the pill is [the one way to add](principles.md#one-way-to-do-each-thing).

   *Check:* no list has two ways to add on one screen.

5. **Say each thing once, in one place.** Said twice, a fact makes people wonder whether the two differ.

   *Check:* no words or figures repeat, and each fact has one home in the app.

6. **Three to five tabs, in the phone's own tab bar.** Use expo-router's `NativeTabs`. It follows people's text size and accessibility settings.

   *Check:* the bar is the system's, not one you drew.

### Sheets and buttons

7. **A sheet fits what it holds.** A coloured header with a round close button, two or three fields or a short list, and one large button: `<Screen sheet area="water">`. Close is the one way out, so there is no Cancel. Only a search is full height, because its results grow.

   *Check:* a gap taller than the content fails. So do more than about five rows.

8. **A sheet's main button is named for what it does**: "Mark done", "Save plant", "Start".

   *Check:* "OK", "Continue", "Confirm", or "Done" on a sheet that saves, fails.

9. **The one action of a screen or a mode is the primary button**, even when its word is "Done". A lone secondary button looks as if the real one has scrolled away.

   *Check:* one filled button, or none if the rows are what you tap.

10. **A sheet's header does not repeat its first row.** Repeats push the button down, and teach people to skip the top.

    *Check:* a noun in both fails.

### Words on rows and pages

11. **A second line is short tags joined by " · ", never a sentence**: "7 plants · 1 job this week". Give a screen reader the sentence through `label`.

    *Check:* a verb or a full stop fails.

12. **Nothing explains the app, sells it or talks about it.** No banners, offers, primers, tips, coach marks or recaps: a toast with Undo is recap enough. Three exceptions:

    - one `WarningBanner`, for a state of the whole app;
    - a `Notice`, for something here that must be dealt with;
    - a `Disclosure`, for a detail few people need.

    *Check:* any text but a title, label, figure, tag or button needs a reason.

## What to cut, and what to keep

One gardening app's redesign cut more than a dozen things. Its owner put four back.

| Cut, and not missed | Put back by the owner |
|---|---|
| An offer to install the widget | Reordering places |
| A primer for the weekly note | Reading a plant's label with the camera |
| "This week last year" | Rough planted dates: "Last year" |
| A recap page after adding | A start page: where to go, what to take |

On the left, the app talks. On the right, the person does something. Ask, in this order:

1. **Does the person do it, or does the app say it?** Doing is a feature. Unasked offers, tips and comparisons are clutter, unless rule 12 excepts them.
2. **Without it, would someone be stuck, slower, or made to enter something untrue?** Without rough dates, someone must invent the day they planted a rose. Keep what passes, however small.
3. **Is it theirs?** Their order, notes and names are theirs to arrange.
4. **If it stays, how little room can it take?** Reordering came back as one quiet button. Rare detail goes in a `Disclosure`.

**Decide with the owner, not for them:**

1. Before building, list every cut in the app's decision record.
2. Afterwards, show before and after side by side, with the list.
3. Put back what they ask for without argument, in the least room.
4. Record what was kept too, so nobody cuts it again.

## The ten parts

| Part | In one line |
|---|---|
| [Principles](principles.md) | One way to do each thing |
| [Wording](wording.md) | Few words, to an adult |
| [Layout](layout.md) | One column, the main action near the thumb |
| [Colour](colour.md) | Names a kind of thing, never good or bad |
| [Motion](motion.md) | The more often it happens, the less it moves |
| [Giving feedback](giving-feedback.md) | Every action gets an answer |
| [Data display](data-display.md) | A figure never stands alone |
| [Forms](forms.md) | Save is always enabled |
| [Empty states](empty-states.md) | Say what is missing, and show how to add it |
| [Accessibility](accessibility.md) | Everyone can use every screen |

[Screen patterns](screen-patterns.md) puts them together into whole screens. Moving an existing app? See [Migrating](migrating.md).

## How the language is kept

- **Screens only put components together.** The lint config fails one that styles anything itself, so a look changes in one place.
- **Tests check what eyes miss**: contrast, 48-point targets, roles, labels and still versions of animations.
- **Decisions are written down, one line each**, in the app's own design skill, so nobody undoes them later (see [AI agents](ai-agents.md)).
