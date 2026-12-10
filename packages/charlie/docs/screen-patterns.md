# Screen patterns

How the components combine into whole screens. Each pattern is a screen file as an app would write it: it only composes charlie components, passes no `style`, and writes no colour. The data hooks (`usePlants` and the like) stand for the app's own.

## A list with add

A tab's page of like things. One Add, top right. Rows in one `ListGroup`; a row opens its item, and a swipe removes it with Undo. With nothing to list, the empty state carries the same Add.

<!-- example: pattern-list -->

```tsx
import { Button, EmptyState, GroupRow, Header, ListGroup, Screen, SearchField, Skeleton, Stack, Text, useToast } from '@jcatterall/charlie';
import { router } from 'expo-router';
import { useState } from 'react';

export default function Plants() {
  const toast = useToast();
  const { plants, remove, restore, reload } = usePlants();
  const [query, setQuery] = useState('');
  const add = () => router.push('/plant');

  if (!plants) return <Screen tabs><Header title="Plants" /><Stack><Skeleton height={56} /><Skeleton lines={4} /></Stack></Screen>;

  const shown = plants.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()));

  async function removePlant(plant: Plant) {
    await remove(plant.id);
    toast({ message: `${plant.name} removed`, area: 'sow', undo: () => restore(plant.id) });
  }

  return (
    <Screen tabs onRefresh={reload}>
      <Header title="Plants" subtitle={`${plants.length} in the garden`} right={<Button label="Add" size="sm" onPress={add} />} />
      {plants.length === 0 ? (
        <EmptyState area="sow" title="No plants yet" line="Add one to start watering." action={{ label: 'Add plant', onPress: add }} />
      ) : (
        <>
          {plants.length > 8 ? <SearchField label="Search plants" value={query} onChange={setQuery} /> : null}
          {shown.length ? (
            <ListGroup>
              {shown.map((p) => (
                <GroupRow key={p.id} title={p.name} subtitle={p.place} value={p.due} area="sow"
                  label={`Open ${p.name}`} onPress={() => router.push(`/plant/${p.id}`)} onRemove={() => removePlant(p)} />
              ))}
            </ListGroup>
          ) : <Text tone="muted">No plants match</Text>}
        </>
      )}
    </Screen>
  );
}
```

- **One way to add**: the pill in the header. The empty state repeats it; nothing else does.
- **Search appears only when the list is long** enough to need it.
- **Removing asks nothing.** The row goes and the toast offers Undo.
- **First load is a skeleton** in the shape of the list.

## A form sheet

A short form that slides up, about one area. The one choice that matters is large, the details are optional, the main button is at the bottom and always enabled. See [Forms](forms.md) for the rules behind each part.

<!-- example: pattern-form -->

```tsx
import { Button, Chip, ChipGroup, FormError, ListRow, Screen, Section, SheetHeader, Stack, Stepper, TextField, useConfirm, useToast } from '@jcatterall/charlie';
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
      toast({ message: editing ? 'Watering updated' : 'Basil watered', detail: `${ml} ml`, area: 'water', undo: entry.undo });
    } catch {
      setError('Could not save');
    }
  }

  async function onDelete() {
    if (!(await ask({ title: 'Delete this watering?', message: 'This cannot be undone.', area: 'water', confirm: 'Delete entry' }))) return;
    await remove();
    close();
    toast({ message: 'Watering deleted' });
  }

  return (
    <Screen sheet area="water">
      <SheetHeader title={editing ? 'Edit watering' : 'Watering'} subtitle={last ? `Last: ${last.ml} ml, ${last.when}` : undefined} onClose={close} />
      <Stepper value={String(ml)} unit="ml" label="water" onMinus={() => setMl(Math.max(0, ml - 50))} onPlus={() => setMl(ml + 50)} />
      <Section title="From">
        <ChipGroup>
          {SOURCES.map((s) => <Chip key={s} label={s} selected={source === s} onPress={() => setSource(source === s ? null : s)} />)}
        </ChipGroup>
      </Section>
      <Stack gap="xs">
        <ListRow label="When" value="Now" onPress={pickWhen} />
        <TextField title="Note" optional multiline value={note} onChange={setNote} />
      </Stack>
      <FormError message={error} />
      <Button label="Save watering" onPress={onSave} />
      {editing ? <Button label="Delete entry" kind="danger" onPress={onDelete} /> : null}
      {sheet}
    </Screen>
  );
}
```

- **The sheet takes its area's colour**: the header is a block, and the chosen chip and the stepper's track follow.
- **The subtitle says what was saved last**, which is often all someone opened the form to check.
- **`close()` is the app's one helper** for leaving a form; it knows where to go when nothing is behind it.

## A details page

A pushed page about one thing. Back names where it goes. The page's title names the thing, so the cards and rows under it give only figures. History is a timeline, newest first. Less common actions are behind "More".

<!-- example: pattern-details -->

```tsx
import { ActionSheet, BackButton, Button, Disclosure, FigureCard, Header, IconButton, ListGroup, ListRow, Screen, Section, Text, Timeline, TimelineItem } from '@jcatterall/charlie';
import { router } from 'expo-router';
import { useState } from 'react';

export default function PlantDetails() {
  const { plant, figures, log } = usePlant();
  const [more, setMore] = useState(false);

  return (
    <Screen>
      <BackButton label="Plants" onPress={() => router.back()} />
      <Header title={plant.name} subtitle={plant.place} right={<IconButton icon="more" label={`More for ${plant.name}`} onPress={() => setMore(true)} />} />

      <FigureCard title="Watered" value={figures.sinceLast} comparison={`Usually every ${figures.usualGap}`} area="water" size="lg"
        facts={[{ label: 'This week', value: String(figures.week) }, { label: 'Last', value: figures.lastAmount }]} />

      <Section title="About">
        <ListGroup>
          <ListRow label="Sown" value={plant.sown} />
          <ListRow label="Longest gap" value={figures.longestGap} detail={figures.longestGapWhen} />
          <Disclosure title="How gaps are counted">
            <Text variant="secondary" tone="muted">From one watering to the next, in whole days. Rain is not counted.</Text>
          </Disclosure>
        </ListGroup>
      </Section>

      <Section title="History">
        {log.length ? (
          <Timeline>
            {log.map((e) => <TimelineItem key={e.id} time={e.day} wideTime title={e.title} subtitle={e.by} note={e.note} area="water" onPress={() => router.push(`/watering/${e.id}`)} />)}
          </Timeline>
        ) : <Text tone="muted">Nothing watered yet</Text>}
      </Section>

      <Button label="Water now" onPress={() => router.push(`/watering?plant=${plant.id}`)} />

      <ActionSheet visible={more} onClose={() => setMore(false)} title={plant.name} actions={[
        { label: 'Edit plant', icon: 'edit', onPress: () => router.push(`/plant/${plant.id}/edit`) },
        { label: 'Share plant', icon: 'share', onPress: sharePlant },
        { label: 'Delete plant', icon: 'trash', danger: true, onPress: deletePlant },
      ]} />
    </Screen>
  );
}
```

- **The figure has its usual value beside it**, and its facts are read aloud with it.
- **A list across many days puts the day in the left column**, with no header for each date.
- **Each entry says who did it**, by name ("by Ada"), where more than one person shares the app.
- **The detail most people will not need** is inside a `Disclosure`.

## A dashboard of figures

A page of figures for one period. One control at the top sets the period for everything under it, and the period is said once. Figures are blocks in their area's colour; charts stay on plain cards. With too little history, the page says so above the cards.

<!-- example: pattern-dashboard -->

```tsx
import { BarChart, Card, ChartLegend, FigureCard, Header, ListGroup, ListRow, MarkBadge, Meter, Notice, Pager, Row, Screen, Section, Segmented, Stack, Text } from '@jcatterall/charlie';
import { useState } from 'react';

export default function Garden() {
  const [range, setRange] = useState<'week' | 'month'>('week');
  const { title, earlier, later, enough, water, sown, beds, days } = useGardenFigures(range);

  return (
    <Screen tabs>
      <Header title="Garden" />
      <Segmented options={[['week', '7 days'], ['month', '30 days']]} value={range} onChange={setRange} />
      <Pager label={title} onPrevious={earlier} onNext={later} previousLabel="Earlier" nextLabel="Later" />

      {enough ? null : <Notice message="Not enough history yet to compare. Comparisons start after three days." />}

      <FigureCard title="Waterings" value={water.average} unit="a day" comparison={water.comparison} direction={water.direction} area="water"
        facts={water.facts} onPress={openWatering} hint="Opens watering" />
      <Row>
        <FigureCard fill title="Sown" value={sown.count} comparison={sown.comparison} direction={sown.direction} area="sow" />
        <FigureCard fill title="Harvested" value={sown.harvest} comparison={null} area="harvest" />
      </Row>

      <Card>
        <Stack gap="sm">
          <Row><MarkBadge area="water" /><Text variant="bodyStrong">Waterings a day</Text></Row>
          <BarChart area="water" average={water.averageNumber} bars={days.map((d) => ({ key: d.key, label: d.short, amount: d.count, partial: d.isToday, detail: d.sentence }))} />
          <ChartLegend items={[{ label: 'Watered', area: 'water' }, { label: 'Average', mark: 'dash' }]} />
        </Stack>
      </Card>

      <Card><Meter label="Beds weeded" value={beds.done} goal={beds.goal} text={`${beds.done} of ${beds.goal}`} area="weed" /></Card>

      <Section title="Each day">
        <ListGroup>{days.map((d) => <ListRow key={d.key} label={d.long} value={String(d.count)} />)}</ListGroup>
      </Section>
    </Screen>
  );
}
```

- **One control sets the period**, and `Pager` names it once: "Last 7 days". No chart repeats it.
- **Every figure has its comparison**, in muted text with an arrow; `null` only where nothing can be compared.
- **Today's bar is `partial`**: full colour with a dashed outline, because the day is not over.
- **The same figures are listed under the chart**, for a screen reader and for anyone who would rather read than tap bars.
- **The meter is for a goal the person set**, and is one colour whatever the figure.
- **A dashboard only reads.** Things are added from the pages that list them.
