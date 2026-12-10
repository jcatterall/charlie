# Design language

Charlie is more than a set of components. It is one way of making a phone app that is calm, quick to use with one thumb, and the same on every screen. This page is the map: each part of the language in a few lines, with a link to the page that sets it out with examples.

## Who it is for

Picture someone using the app with one hand, in poor light, with their mind on something else. They want to do one thing and put the phone down. When a rule does not cover a case, ask what that person needs:

- **One thumb reaches everything that matters.** The main action is large and at the bottom.
- **The common case is open, tap, save.** Defaults do the rest.
- **A slip is put right afterwards, never prevented with a question.**
- **The screen is calm.** Plain words, one colour and one shape for each kind of thing, nothing that judges.

## The ten parts

| Part | In one line | Page |
|---|---|---|
| Principles | One way to do each thing; save first, offer Undo; restyle, never rearrange | [Principles](principles.md) |
| Voice and wording | Say what happened, in few words, to an adult | [Wording](wording.md) |
| Layout and density | One column, 16-point gutters, the main action within a thumb's reach, text that never truncates | [Layout](layout.md) |
| Colour roles | Colour names a kind of thing; it never says good or bad, and never works alone | [Colour](colour.md) |
| Motion | The more often something happens, the smaller its movement; everything has a still version | [Motion](motion.md) |
| Feedback | Every action answers: a toast for what happened, "Could not" for what did not | [Giving feedback](giving-feedback.md) |
| Data display | A figure never stands alone, and a chart can be read without seeing it | [Data display](data-display.md) |
| Forms | Label above a required field, inside an optional one; Save is always enabled | [Forms](forms.md) |
| Empty states | Say what is missing and for when, and carry the button that adds it | [Empty states](empty-states.md) |
| Accessibility | 48-point targets, roles and labels, no signal by colour alone, text that scales | [Accessibility](accessibility.md) |

Then see [Screen patterns](screen-patterns.md) for how the components combine into whole screens: a list with add, a form sheet, a details page and a dashboard of figures.

## The language in one screen

Every rule above shows in this one small screen. It saves at once and offers Undo, its figure has its usual value beside it, its button says what it does, and it styles nothing itself.

```tsx
import { Button, FigureCard, GroupRow, Header, ListGroup, Screen, Section, useToast } from '@jcatterall/charlie';

export default function Watering() {
  const toast = useToast();
  const { week, plants, water, unwater } = useWatering();

  async function waterNow(plant: Plant) {
    const entry = await water(plant.id);                    // Save first.
    toast({ message: `${plant.name} watered`, area: 'water', // Say what happened.
      undo: () => unwater(entry.id) });                      // Offer Undo; never ask.
  }

  return (
    <Screen tabs>
      <Header title="Watering" />
      <FigureCard title="This week" value={String(week.count)} comparison={`Was ${week.before}`}
        direction={week.direction} area="water" />
      <Section title="Due today">
        <ListGroup>
          {plants.map((p) => (
            <GroupRow key={p.id} title={p.name} subtitle={p.due} area="water"
              label={`Water ${p.name}`} onPress={() => waterNow(p)} />
          ))}
        </ListGroup>
      </Section>
      <Button label="Add plant" onPress={addPlant} />
    </Screen>
  );
}
```

## How the language is kept

- **Screens only compose components.** The lint config fails a screen that styles anything itself, so a look can only change in one place.
- **Tests check what eyes miss**: contrast for every colour pair of a theme, 48-point targets, roles and labels, and a still version of every animation.
- **Decisions are written down, one line each**, in the app's own design skill, so a later change does not undo them (see [AI agents](ai-agents.md)).
