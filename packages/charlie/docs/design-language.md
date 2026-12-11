# Design language

Charlie is more than a set of components. It is one way of making a phone app that is calm, quick to use with one thumb, and the same on every screen. This page is the map: each part of the language in a few lines, with a link to the page that sets it out with examples.

## Who it is for

Picture someone using the app with one hand, in poor light, with their mind on something else. They want to do one thing and put the phone down. When a rule does not cover a case, ask what that person needs:

- **One thumb reaches everything that matters.** The main action is large and at the bottom.
- **The common case is open, tap, save.** Defaults do the rest.
- **A slip is put right afterwards, never prevented with a question.**
- **The screen is calm.** Plain words, one colour and one shape for each kind of thing, nothing that judges.

## The essence

Soft Blocks is simple, soft and blocky: few things on a screen, each large, and nothing that asks to be read. An app can use every charlie component and still miss this. Trowel did on its first move in December 2026: its week page drew with charlie's `Card`, and still opened on a title, a pill, a line of four facts, a switch and thin ruled rows, each with a deadline in colour and a small photo. Its owner called it "too cluttered and complex". The rebuilt page opens on "This week", two blocks, one switch and the jobs.

These twelve rules are the difference. Each has its reason, an example and a check a reviewer can make from a screenshot. Cite them by number in a brief or a review: "essence 8".

### What goes on a screen

1. **Few things on a screen, each large.** A page's first screenful holds a title, at most three blocks, at most one control that changes the view, and the start of one list. Someone glancing at a phone in one hand chooses among four things at once, not twelve, and large things can be hit without aiming. Example: Trowel's week is "This week", a To do block and a Weather block, "This week / Next week", then the jobs. *Check:* count the kinds of thing above the fold; six or more is too many.

2. **A big title with at most one action pill.** `Header` says where you are; its subtitle is one line of facts ("37 plants · 7 places"); its right side holds one pill for the one thing the page adds, or one "More" `IconButton` on a page about one thing. Two pills make a person choose before they have read the page. Example: `<Header title="Garden" subtitle="37 plants · 7 places" right={<Button label="Add" size="sm" onPress={add} />} />`. *Check:* more than one control beside the title fails.

3. **A few blocks to glance at or tap, then one list.** A `Block` holds a small label, one large figure and one muted line: "To do", "4 jobs", "About 2 h". Blocks sit two to a row or one across. Under them comes one list: a `ListGroup` on the page's paper, or a `Timeline`. One list may have sections (each place in the garden), but a page never has two kinds of list, a card inside a card, or a block with a paragraph in it. A block is read in a glance because it holds one figure; a second figure makes it a table. *Check:* every block has one figure, and the page has one kind of row.

4. **A dashed button under a list adds to it or shows the rest of it.** `MoreButton` sits where the next row would be, and its dashed outline says nothing is there yet. Use it when the page holds more than one list, or when the header's pill adds something else: Trowel's Garden has "Add" for a plant in the header and a dashed "Add a place" under the places. When the page is one list, the header's pill is the one way to add and there is no dashed row, because two routes to one job is [one too many](principles.md). *Check:* no list can be added to from two places on one screen.

5. **Say each thing once, in one place.** A fact, a figure or a setting appears once on a screen and has one home in the app. Trowel's old week gave the sunset in a status line and again in a line with the soil; now it is the Weather block's figure and nowhere else, and the time to spend each week moved from the week page to You. A thing said twice makes a person wonder whether the two differ. *Check:* no words or figures repeat on one screenshot.

6. **Three to five tabs, in the phone's own tab bar.** Use the platform's bar (expo-router's `NativeTabs`: floating glass on iPhone, Material on Android), not a drawn one. People already know how it behaves, and it keeps to the system's text size and accessibility settings without any work. Example: Trowel's tabs are Week, Garden, Find and You.

### Sheets and buttons

7. **A sheet fits what it holds.** A sheet is its coloured header block with the round close button, two or three fields or one short list, and one large button pinned at the bottom: `<Screen sheet area="water">`. It is as tall as its content. No Cancel button, because the round close is the one way out. A full-height sheet with three rows in it reads as a page that failed to load. Only a search, whose results grow, takes the full height. *Check:* a sheet with empty space between its content and its button that is taller than the content itself fails, as does a sheet with more than about five rows before the button.

8. **A sheet's main button is named for what it does.** "Mark done", "Save plant", "Start": the words say what a tap will do, so the sheet need not be read first. *Check:* a button reading "OK", "Done" on a sheet that saves, "Continue" or "Confirm" fails.

9. **The one action of a screen or a mode is the primary button.** Where there is one thing to do next, it is the filled primary `Button`, even when the word is "Done" at the foot of a reorder mode. A lone secondary button looks as if the real one has scrolled out of view. And there is never a second primary: a page with two has not decided what it is for. *Check:* each screen or mode has exactly one filled primary button, or none because rows are what you tap.

10. **A sheet's header does not repeat its first row.** The header block names the thing, so the first row under it starts with what is new. One of Trowel's rebuilt sheets said the same thing in its header's subtitle, in its description and in its first row; two of the three went. Repeated words push the button down and train people to skip the top of every sheet. *Check:* read the `SheetHeader` title and subtitle, then the first row; any shared noun fails.

### Words on rows and pages

11. **A second line is short tags joined by " · ", never a sentence.** A row's subtitle and a block's muted line give two or three facts: "Climbing rose 'Compassion' · Until 6 Mar", "7 plants · 1 job this week". A sentence there ("'June' is growing in your back border") is read word by word; tags are picked out. Join with a middle dot with a space each side, and give the fuller sentence to the screen reader through `label`. *Check:* a second line with a verb or a full stop fails.

12. **Nothing explains the app, sells it or talks about it.** No banners, offers, primers, tips, coach marks, "did you know", recaps after a save, or lines on how a figure was worked out. Each is the app speaking about itself while someone is trying to do one thing. After a save, the toast says what happened and offers Undo; that is the whole recap. The exceptions are the ones the components already name: one `WarningBanner` for a state of the whole app, a `Notice` for something on this page that must be dealt with, and a `Disclosure` for a detail few people need ("How gaps are counted"). *Check:* any text on the page that is not a title, a label, a figure, a tag or a button needs a reason.

## What to cut, and what to keep

Moving an app onto these rules means cutting, and some cuts are wrong. Trowel's redesign cut more than a dozen things, and its owner put four back on seeing the result. The two lists show how to tell a feature from clutter.

| Cut, and not missed | Put back by the owner |
|---|---|
| An offer to install the widget | Reordering places |
| A primer and a reminder for the weekly note | Reading a plant's label with the camera when adding |
| "This week last year", an almanac line, a season bar | Rough planted dates: "Last year", "Longer ago" |
| Suggestions and a recap page in the add flow | A start page before stepping through the jobs: where to go and what to take |
| Shelves and describe-it chips on the search page | |

Everything on the left is the app saying something nobody asked for. Everything on the right is something the person does, or needs in order to do it. So ask of each thing, in this order:

1. **Does the person do it, or does the app say it?** A thing the person does (reorder, scan, choose, start) is a feature. A thing the app says unasked (an offer, a tip, a comparison, a suggestion) is clutter unless rule 12's exceptions cover it.
2. **Without it, would someone be stuck, slower, or made to enter something untrue?** Without rough dates, a person who planted a rose "some time last year" must invent a day. Without the start page, they find out at the far bed that they needed loppers. Keep what passes this, however small.
3. **Is it theirs?** The order of a person's own things, their notes and their names for things are theirs to arrange. Cutting control over someone's own data reads as the app knowing better.
4. **If it stays, how little room can it take?** Keeping a feature is not keeping its place on the screen. Every one of the four came back smaller: reordering is a quiet button under the tiles that opens a mode, the label reader is one choice on the add sheet's first step, the rough dates are two more choices beside the exact one. Detail that few need goes in a `Disclosure` (a plant's history, its varieties), which is folding, not cutting.

**Decide with the owner, not for them.** Before building, list every cut by name, one line each, in the app's decision record. After building, show the owner the before and after screenshots side by side, with the list. Put back what they ask for without argument, by question 4, and record the kept list beside the cut list so a later pass does not cut it again. Trowel's lists are in its `docs/adr/0013-soft-blocks.md`.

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

Then see [Screen patterns](screen-patterns.md) for how the components combine into whole screens: a list with add, a form sheet, a details page, a dashboard of figures, and the smaller patterns learned from two apps. To bring an app that already exists onto the language, see [Migrating an existing app](migrating.md).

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
              label={`Water ${p.name}`} chevron={false} onPress={() => waterNow(p)} />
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
