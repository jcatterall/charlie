# Screen patterns

Start a whole screen from a working example, then copy its code.

Each uses only charlie components, with no `style` and no colours. Hooks such as `usePlants` stand for your own data. For the home screen, see [Home-screen widgets](widgets.md).

## A list with add

A tab that lists one kind of thing. Tap a row to open it. Swipe to remove it, with Undo.

<!-- example: pattern-list -->

- **One way to add**: the header's pill, which only the empty state repeats.
- **Search appears only when the list needs it**, here above 8 plants.
- **Removing asks nothing.** The row goes, and the toast offers Undo.
- **The first load is a skeleton** in the shape of the list.

```tsx
import {
  Button,
  EmptyState,
  GroupRow,
  Header,
  ListGroup,
  Screen,
  SearchField,
  Skeleton,
  Stack,
  Text,
  useToast,
} from '@jcatterall/charlie';
import { router } from 'expo-router';
import { useState } from 'react';

export default function Plants() {
  const toast = useToast();
  const { plants, remove, restore, reload } = usePlants();
  const [query, setQuery] = useState('');
  const add = () => router.push('/plant');

  if (!plants)
    return (
      <Screen tabs>
        <Header title="Plants" />
        <Stack>
          <Skeleton height={56} />
          <Skeleton lines={4} />
        </Stack>
      </Screen>
    );

  const shown = plants.filter((p) =>
    p.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  async function removePlant(plant: Plant) {
    await remove(plant.id);
    toast({
      message: `${plant.name} removed`,
      area: 'sow',
      undo: () => restore(plant.id),
    });
  }

  return (
    <Screen tabs onRefresh={reload}>
      <Header
        title="Plants"
        subtitle={`${plants.length} in the garden`}
        right={<Button label="Add" size="sm" onPress={add} />}
      />
      {plants.length === 0 ? (
        <EmptyState
          area="sow"
          title="No plants yet"
          line="Add one to start watering."
          action={{ label: 'Add plant', onPress: add }}
        />
      ) : (
        <>
          {plants.length > 8 ? (
            <SearchField
              label="Search plants"
              value={query}
              onChange={setQuery}
            />
          ) : null}
          {shown.length ? (
            <ListGroup>
              {shown.map((p) => (
                <GroupRow
                  key={p.id}
                  title={p.name}
                  subtitle={p.place}
                  value={p.due}
                  area="sow"
                  label={`Open ${p.name}`}
                  onPress={() => router.push(`/plant/${p.id}`)}
                  onRemove={() => removePlant(p)}
                />
              ))}
            </ListGroup>
          ) : (
            <Text tone="muted">No plants match</Text>
          )}
        </>
      )}
    </Screen>
  );
}
```

## A form sheet

A short form that slides up from the bottom, about one [area](areas-and-shapes.md). [Forms](forms.md) has the rules behind each part.

<!-- example: pattern-form -->

- **The sheet takes its area's colour**: its header, the chosen chip and the stepper's track.
- **The subtitle says what was saved last.** Often that is all someone came to check.
- **`close()` is the app's one helper for leaving a form.** It knows where to go when nothing is behind the form.

```tsx
import {
  Button,
  Chip,
  ChipGroup,
  FormError,
  ListRow,
  Screen,
  Section,
  SheetHeader,
  Stack,
  Stepper,
  TextField,
  useConfirm,
  useToast,
} from '@jcatterall/charlie';
import { useState } from 'react';

const SOURCES = ['Tap', 'Rainwater', 'Pond'];

export default function Watering() {
  const toast = useToast();
  const [ask, sheet] = useConfirm();
  const { editing, last, save, remove } = useWateringForm();
  const [ml, setMl] = useState(editing?.ml ?? last?.ml ?? 250);
  const [source, setSource] = useState(editing?.source ?? null);
  const [note, setNote] = useState(editing?.note ?? '');
  const [error, setError] = useState<string | null>(null);

  async function onSave() {
    if (ml <= 0) return setError('Choose an amount');
    try {
      const entry = await save({ ml, source, note });
      close();
      toast({
        message: editing ? 'Watering updated' : 'Basil watered',
        detail: `${ml} ml`,
        area: 'water',
        undo: entry.undo,
      });
    } catch {
      setError('Could not save');
    }
  }

  async function onDelete() {
    if (
      !(await ask({
        title: 'Delete this watering?',
        message: 'This cannot be undone.',
        area: 'water',
        confirm: 'Delete entry',
      }))
    )
      return;
    await remove();
    close();
    toast({ message: 'Watering deleted' });
  }

  return (
    <Screen sheet area="water">
      <SheetHeader
        title={editing ? 'Edit watering' : 'Watering'}
        subtitle={
          last ? `Last: ${last.ml} ml, ${last.when}` : undefined
        }
        onClose={close}
      />
      <Stepper
        value={String(ml)}
        unit="ml"
        label="Water"
        onMinus={() => setMl(Math.max(0, ml - 50))}
        onPlus={() => setMl(ml + 50)}
      />
      <Section title="From">
        <ChipGroup>
          {SOURCES.map((s) => (
            <Chip
              key={s}
              label={s}
              selected={source === s}
              onPress={() => setSource(source === s ? null : s)}
            />
          ))}
        </ChipGroup>
      </Section>
      <Stack gap="xs">
        <ListRow label="When" value="Now" onPress={pickWhen} />
        <TextField
          title="Note"
          optional
          multiline
          value={note}
          onChange={setNote}
        />
      </Stack>
      <FormError message={error} />
      <Button label="Save watering" onPress={onSave} />
      {editing ? (
        <Button
          label="Delete entry"
          kind="danger"
          onPress={onDelete}
        />
      ) : null}
      {sheet}
    </Screen>
  );
}
```

## A details page

A page about one thing, such as one plant, opened from a list. Less common actions sit behind "More".

<!-- example: pattern-details -->

- **The title names the thing**, so the block and rows give only figures.
- **The block holds one figure**, with its usual value beside it. Other figures are rows below.
- **History is a timeline**, newest first.
- **Across many days, the day goes in the left column**, with no header for each date.
- **Each entry says who did it, by name** ("by Ada"), when people share the app.
- **Detail most people will not need** goes in a `Disclosure`.

```tsx
import {
  ActionSheet,
  BackButton,
  Button,
  Disclosure,
  FigureCard,
  Header,
  IconButton,
  ListGroup,
  ListRow,
  Screen,
  Section,
  Text,
  Timeline,
  TimelineItem,
} from '@jcatterall/charlie';
import { router } from 'expo-router';
import { useState } from 'react';

export default function PlantDetails() {
  const { plant, figures, log } = usePlant();
  const [more, setMore] = useState(false);

  return (
    <Screen>
      <BackButton label="Plants" onPress={() => router.back()} />
      <Header
        title={plant.name}
        subtitle={plant.place}
        right={
          <IconButton
            icon="more"
            label={`More for ${plant.name}`}
            onPress={() => setMore(true)}
          />
        }
      />

      <FigureCard
        title="Watered"
        value={figures.sinceLast}
        comparison={`Usually every ${figures.usualGap}`}
        area="water"
        size="lg"
      />

      <Section title="About">
        <ListGroup>
          <ListRow label="Sown" value={plant.sown} />
          <ListRow
            label="Longest gap"
            value={figures.longestGap}
            detail={figures.longestGapWhen}
          />
          <Disclosure title="How gaps are counted">
            <Text variant="secondary" tone="muted">
              From one watering to the next, in whole days. Rain is
              not counted.
            </Text>
          </Disclosure>
        </ListGroup>
      </Section>

      <Section title="History">
        {log.length ? (
          <Timeline>
            {log.map((e) => (
              <TimelineItem
                key={e.id}
                time={e.day}
                wideTime
                title={e.title}
                subtitle={e.by}
                note={e.note}
                area="water"
                onPress={() => router.push(`/watering/${e.id}`)}
              />
            ))}
          </Timeline>
        ) : (
          <Text tone="muted">Nothing watered yet</Text>
        )}
      </Section>

      <Button
        label="Water now"
        onPress={() => router.push(`/watering?plant=${plant.id}`)}
      />

      <ActionSheet
        visible={more}
        onClose={() => setMore(false)}
        title={plant.name}
        actions={[
          {
            label: 'Edit plant',
            icon: 'edit',
            onPress: () => router.push(`/plant/${plant.id}/edit`),
          },
          {
            label: 'Share plant',
            icon: 'share',
            onPress: sharePlant,
          },
          {
            label: 'Delete plant',
            icon: 'trash',
            danger: true,
            onPress: deletePlant,
          },
        ]}
      />
    </Screen>
  );
}
```

## A dashboard of figures

Figures for one period. One control at the top sets it for everything below.

<!-- example: pattern-dashboard -->

- **One control sets the period, and names it.** No card or chart repeats it. To step back through weeks, swap the `Segmented` for a `Pager`, never both.
- **Each block holds one figure.** Its extra facts are on the page it opens.
- **Figures are blocks, charts sit on plain cards.** With too little history, a `Notice` above them says so.
- **Every figure has its comparison**, in muted text with an arrow. Pass `null` only where nothing can be compared.
- **Today's bar is `partial`**: full colour with a dashed outline, because the day is not over.
- **The chart's figures are also a list**, for screen readers and anyone who would rather read.
- **The meter is for a goal the person set**, and stays one colour whatever the figure.
- **A dashboard only shows things.** People add them from the pages that list them.

```tsx
import {
  BarChart,
  Card,
  ChartLegend,
  FigureCard,
  Header,
  ListGroup,
  ListRow,
  MarkBadge,
  Meter,
  Notice,
  Row,
  Screen,
  Section,
  Segmented,
  Stack,
  Text,
} from '@jcatterall/charlie';
import { useState } from 'react';

export default function Garden() {
  const [range, setRange] = useState<'week' | 'month'>('week');
  const { enough, water, sown, beds, days } =
    useGardenFigures(range);

  return (
    <Screen tabs>
      <Header title="Garden" />
      <Segmented
        options={[
          ['week', '7 days'],
          ['month', '30 days'],
        ]}
        value={range}
        onChange={setRange}
      />

      {enough ? null : (
        <Notice message="Comparisons start after three days." />
      )}

      <FigureCard
        title="Waterings"
        value={water.average}
        unit="a day"
        comparison={water.comparison}
        direction={water.direction}
        area="water"
        onPress={openWatering}
        hint="Opens watering"
      />
      <Row>
        <FigureCard
          fill
          title="Sown"
          value={sown.count}
          comparison={sown.comparison}
          direction={sown.direction}
          area="sow"
        />
        <FigureCard
          fill
          title="Harvested"
          value={sown.harvest}
          comparison={null}
          area="harvest"
        />
      </Row>

      <Card>
        <Stack gap="sm">
          <Row>
            <MarkBadge area="water" />
            <Text variant="bodyStrong">Waterings a day</Text>
          </Row>
          <BarChart
            area="water"
            average={water.averageNumber}
            bars={days.map((d) => ({
              key: d.key,
              label: d.short,
              amount: d.count,
              partial: d.isToday,
              detail: d.sentence,
            }))}
          />
          <ChartLegend
            items={[
              { label: 'Watered', area: 'water' },
              { label: 'Average', mark: 'dash' },
            ]}
          />
        </Stack>
      </Card>

      <Card>
        <Meter
          label="Beds weeded"
          value={beds.done}
          goal={beds.goal}
          text={`${beds.done} of ${beds.goal}`}
          area="weed"
        />
      </Card>

      <Section title="Each day">
        <ListGroup>
          {days.map((d) => (
            <ListRow
              key={d.key}
              label={d.long}
              value={String(d.count)}
            />
          ))}
        </ListGroup>
      </Section>
    </Screen>
  );
}
```

## Smaller patterns

Each of these is part of a screen rather than a whole one.

### A details page with a photo

Got a photo? Lead with it. In order: the back button, a `PhotoTile` at `size="lg"`, then `Header` with the name and "More".

```tsx
<Screen>
  <BackButton label="Garden" onPress={() => router.back()} />
  <PhotoTile
    size="lg"
    aspect={4 / 3}
    area="garden"
    source={photo ? { uri: photo.uri } : null}
    title={plant.otherName}
    subtitle={
      photo ? `Photo: ${photo.author}, ${photo.licence}` : undefined
    }
    label={`${photo?.alt ?? plant.name}. Opens the photo.`}
    onPress={openPhoto}
  />
  <Header
    title={plant.name}
    subtitle={plant.place}
    right={
      <IconButton
        icon="more"
        label={`More for ${plant.name}`}
        onPress={() => setMore(true)}
      />
    }
  />
  {/* then the page's blocks and its one list */}
</Screen>
```

- **The page's title is the `Header`, under the photo.** The tile's own `title` is two sizes smaller, so there the name reads as a caption and "More" has nowhere to sit.
- **The tile's caption adds something**: the thing's other name, or the photo's credit. Never the title again.
- **The photo is 4 by 3**, so the title stays on the first screenful. `source={null}` draws the area's block in the same frame, so nothing moves when the photo arrives.
- **No caption needed?** Leave out `title` and `subtitle`, but give a `label`, so a screen reader still hears what it shows.

### A reorder mode

A quiet button under the list opens this mode for rearranging a person's own rows. The list then shows only names, each with "Up" and "Down".

```tsx
<Stack>
  <ListGroup>
    {places.map((p, i) => (
      <GroupRow
        key={p.id}
        title={p.name}
        subtitle={p.kind}
        trailing={
          <Row gap="sm">
            <Button
              kind="secondary"
              size="sm"
              label="Up"
              accessibilityLabel={`Move ${p.name} up`}
              disabled={i === 0}
              onPress={() => move(p, -1)}
            />
            <Button
              kind="secondary"
              size="sm"
              label="Down"
              accessibilityLabel={`Move ${p.name} down`}
              disabled={i === places.length - 1}
              onPress={() => move(p, 1)}
            />
          </Row>
        }
      />
    ))}
  </ListGroup>
  <Button
    label="Done"
    accessibilityLabel="Done reordering"
    onPress={leave}
  />
</Stack>
```

- **Rows move with words, not arrows or a drag handle.** Rows in a `ListGroup` cannot be dragged yet ([roadmap](roadmap.md)). Words need no explaining, work with one thumb and in gloves, and read the same to a screen reader.
- **Each move saves and shows at once**, so leaving loses nothing.
- **Say where the row went.** A screen reader says nothing when the focused row moves, so announce it: "Back border, 2 of 7".
- **"Done" is the primary button, under the list.** It is the mode's one action ([essence](design-language.md#the-essence) rule 9). It sits where the mode was opened, because the top may be off the screen.
- **The rows do nothing else in this mode**: no arrow, no tap, no swipe. Renaming and deleting stay on the thing's own page.
- **Cards in a `BlockGrid` are different: they move by dragging only**, with no Up, Down or arrow buttons. A screen reader cannot drag, so each card offers "Move earlier" and "Move later" as actions, beside resize and remove. See [Card grid](components/grid.md).

### A start page before a step-through

A flow through several things, such as a round of garden jobs, opens on one sheet. It says what is ahead and what to bring.

```tsx
<Screen sheet area="garden">
  <SheetHeader
    title="Start jobs"
    subtitle="3 jobs · About 1 h 30 min"
    onClose={close}
  />
  <Section title="Places">
    <ListGroup>
      {round.places.map((p) => (
        <GroupRow
          key={p.id}
          title={p.name}
          subtitle={p.jobs}
          image={p.photo}
        />
      ))}
    </ListGroup>
  </Section>
  <Section title="Take">
    <ChipGroup>
      {round.tools.map((t) => (
        <Chip
          key={t}
          label={t}
          selected={packed.has(t)}
          onPress={() => toggle(t)}
        />
      ))}
    </ChipGroup>
  </Section>
  <Button label="Start" onPress={start} />
</Screen>
```

- **Keep it only if it saves a trip.** This one says what to bring before someone reaches the far end of the garden. A page that only says "Ready?" should go.
- **The subtitle gives the size of the job** as tags: how many, and how long.
- **One button, "Start".** Nothing has to be done first.
- **Easy to cut by mistake** in a redesign: see [what to cut, and what to keep](design-language.md#what-to-cut-and-what-to-keep).

### A free-limit sheet

At a free plan's limit, the action someone tried opens this small sheet in place of the form.

```tsx
<Screen sheet area="garden">
  <SheetHeader title="Free limit reached" onClose={close} />
  <EmptyState
    area="garden"
    title="Free gardens hold 10 plants"
    line="Yours has 10. Nothing is removed."
    action={{ label: 'See the subscription', onPress: openPlan }}
  />
  {canSearch ? (
    <Button
      kind="quiet"
      label="Find a plant by name"
      onPress={search}
    />
  ) : null}
</Screen>
```

- **Show it only at the moment it applies.** No banner counts down to the limit, and no page mentions the plan before then ([essence](design-language.md#the-essence) rule 12).
- **A fact, then a reassurance.** "Free gardens hold 10 plants" is the limit. "Nothing is removed" answers the worry. No "Upgrade now", "Unlock" or list of benefits: the plan's own page does that.
- **The button says where it goes**: "See the subscription". It opens the plan's page and buys nothing.
- **If a free way to the same result exists, offer it** as a quiet button under the main one.

### A sheet after an action sheet

An `ActionSheet` row can open a sheet or a form: "Edit plant" under "More" closes the action sheet, and the edit form slides up. `ActionSheet` calls `onClose` before the row's `onPress`, so set the form's state or push its route in `onPress`. No timer needed.

Checked on iPhone in December 2026. If a form fails to appear on Android, report it in charlie's issues rather than adding a delay.
