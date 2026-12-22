import {
  AnimatedPressable, BackButton, Breathing, Button, Card, ChoiceSheet, EmptyState, Fact, FactRow, GroupRow, Header, Highlight, IconButton, ListGroup, ListRow, Mark, NoteRow, Pager, Reveal, Section, SheetHeader, Spinner, Stack,
  space, Segmented, Text, ToastBar, useColors, useConfirm, usePress, useToast, WarningBanner,
} from '@jcatterall/charlie';
import { useState, type ComponentType } from 'react';
import { View } from 'react-native';

function HeaderAndSection() {
  return (
    <Stack>
      <Header title="Garden" subtitle="12 plants" right={<IconButton icon="plus" label="Add plant" onPress={() => {}} />} />
      <Section title="Due today" action={<Button label="Add" kind="quiet" size="sm" onPress={() => {}} />}>
        <ListGroup>
          <GroupRow title="Basil" subtitle="Water, 250 ml" area="milk" onPress={() => {}} />
          <GroupRow title="Fern" subtitle="Mist" area="mint" onPress={() => {}} />
        </ListGroup>
      </Section>
    </Stack>
  );
}

function SheetHeaderClose() {
  return (
    <Stack>
      <SheetHeader onClose={() => {}} />
      <ListGroup>
        <GroupRow title="Notes" area="butter" onPress={() => {}} />
        <GroupRow title="Settings" area="heather" onPress={() => {}} />
      </ListGroup>
    </Stack>
  );
}

const DAYS = ['Sun 1 Mar', 'Mon 2 Mar', 'Tue 3 Mar'];

function BackAndPager() {
  const [day, setDay] = useState(DAYS.length - 1);
  return (
    <Stack>
      <BackButton label="Settings" onPress={() => {}} />
      <Pager label={DAYS[day]!} previousLabel="Day before" nextLabel="Day after"
        onPrevious={day > 0 ? () => setDay(day - 1) : undefined} onNext={day < DAYS.length - 1 ? () => setDay(day + 1) : undefined} />
    </Stack>
  );
}

function WarningBannerExample() {
  const toast = useToast();
  return (
    <Stack gap="xs">
      <WarningBanner message="Offline. Changes will sync." />
      <WarningBanner icon="alert" message="Backup is off" hint="Opens backup settings" onPress={() => toast({ message: 'Backup settings would open' })} />
    </Stack>
  );
}

function ChoiceSheetExample() {
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [ask, sheet] = useConfirm();
  const remove = async () => {
    if (!(await ask({ title: 'Delete this plant?', message: 'Its history is deleted too. This cannot be undone.', confirm: 'Delete plant', area: 'pea' }))) return;
    toast({ message: 'Plant deleted' });
  };
  return (
    <Stack>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        <Button label="Change dates" size="sm" kind="secondary" onPress={() => setAsking(true)} />
        <Button label="Delete plant" size="sm" kind="danger" onPress={remove} />
      </View>
      <ChoiceSheet visible={asking} onClose={() => setAsking(false)} title="Change which dates?" choices={[
        { label: 'Only Tue 3 Mar', onPress: () => toast({ message: 'Tue 3 Mar changed' }) },
        { label: 'This and later dates', onPress: () => toast({ message: 'Later dates changed' }) },
      ]} />
      {sheet}
    </Stack>
  );
}

function ToastSwipe() {
  const [shown, setShown] = useState(true);
  return (
    <Stack>
      {shown ? (
        <ToastBar message="Entry saved" detail="Basil, 250 ml" area="milk" actions={[{ label: 'Undo', onPress: () => setShown(false) }]} onDismiss={() => setShown(false)} />
      ) : (
        <View style={{ alignSelf: 'flex-start' }}><Button label="Show the bar again" size="sm" kind="secondary" onPress={() => setShown(true)} /></View>
      )}
      <Text variant="secondary" tone="muted">Swipe the bar down or to either side.</Text>
    </Stack>
  );
}

function ListRowExample() {
  return (
    <ListGroup>
      <ListRow label="Longest gap" value="3h" detail="Tue, 00:53" />
      <ListRow label="Units" value="Metric" onPress={() => {}} />
      <ListRow label="Watering"><IconButton icon="more" label="More for watering" onPress={() => {}} /></ListRow>
    </ListGroup>
  );
}

function GroupRowRemove() {
  const toast = useToast();
  const [plants, setPlants] = useState(['Basil', 'Fern', 'Mint']);
  const remove = (name: string) => {
    setPlants((all) => all.filter((p) => p !== name));
    toast({ message: `${name} removed`, area: 'pea', undo: () => setPlants((all) => [...all, name]) });
  };
  return plants.length ? (
    <ListGroup>
      {plants.map((p) => <GroupRow key={p} title={p} subtitle="Swipe left, or tap Remove" area="pea" onRemove={() => remove(p)} />)}
    </ListGroup>
  ) : <Button label="Put the plants back" size="sm" kind="secondary" onPress={() => setPlants(['Basil', 'Fern', 'Mint'])} />;
}

function PressExample() {
  const color = useColors();
  const [times, setTimes] = useState(0);
  const { style, ...press } = usePress();
  return (
    <AnimatedPressable {...press} onPress={() => setTimes(times + 1)} accessibilityRole="button"
      style={[{ padding: space.lg, borderRadius: 20, backgroundColor: color.surface }, style]}>
      <Text variant="bodyStrong">Water the basil</Text>
      <Text variant="secondary" tone="muted">{times === 1 ? 'Watered once' : `Watered ${times} times`}</Text>
    </AnimatedPressable>
  );
}

function RevealExample() {
  const [kind, setKind] = useState<'look' | 'water'>('look');
  return (
    <Stack>
      <Segmented options={[['look', 'Look'], ['water', 'Water']]} value={kind} onChange={setKind} />
      <Reveal open={kind === 'water'}><ListGroup><ListRow label="Amount" value="250 ml" /></ListGroup></Reveal>
    </Stack>
  );
}

function BreathingExample() {
  const [on, setOn] = useState(true);
  return (
    <View style={{ alignItems: 'center', gap: space.lg }}>
      <Breathing on={on}><Mark area="milk" size={64} /></Breathing>
      <Text>{on ? 'Watering, since 09:10' : 'Not watering'}</Text>
      <Button label={on ? 'Stop' : 'Start'} size="sm" kind="secondary" onPress={() => setOn(!on)} />
    </View>
  );
}

function HighlightExample() {
  const [on, setOn] = useState(false);
  return (
    <Stack>
      <Highlight on={on} onDone={() => setOn(false)}>
        <ListGroup><GroupRow title="Basil" subtitle="Added today" area="pea" /></ListGroup>
      </Highlight>
      <Button label="Mark it" size="sm" kind="secondary" onPress={() => setOn(true)} />
    </Stack>
  );
}

function Facts() {
  return (
    <Stack>
      <FactRow>
        <Fact label="Longest gap" value="6 days" detail="In March" />
        <Fact label="Average" value="3 days" />
      </FactRow>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
        <Text variant="bodyStrong" style={{ flex: 1 }}>Basil</Text>
        <Fact inline label="Last watered" value="09:10" />
      </Card>
    </Stack>
  );
}

function SpinnerExample() {
  return (
    <Stack>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <Spinner label="Connecting" />
        <Text tone="muted">Connecting</Text>
      </View>
      <Text variant="secondary" tone="muted">With Reduce Motion on, the spinner is three still dots.</Text>
    </Stack>
  );
}

function EmptyStatePlay() {
  return <EmptyState art="play" area="lilac" shapes={['leaf', 'scallop', 'pebble']} title="No activities yet" line="Add the things you do together." action={{ label: 'Add activity', onPress: () => {} }} />;
}

function EmptyStatePicture() {
  const seedling = (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View style={{ flexDirection: 'row' }}>
        <Mark area="pea" shape="leaf" size={56} turn={-35} />
        <Mark area="pea" shape="leaf" size={40} turn={55} />
      </View>
      <Mark area="apricot" shape="arch" size={60} />
    </View>
  );
  return <EmptyState area="pea" picture={seedling} title="Nothing planted yet" action={{ label: 'Add plant', onPress: () => {} }} />;
}

function NoteRows() {
  return (
    <ListGroup>
      <NoteRow title="Seeds to buy" date="Tuesday" preview="Basil, two trays" onPress={() => {}} />
      <NoteRow title="What to prune in March" date="12 Feb" preview="Climbing rose, back to two buds" onPress={() => {}} />
    </ListGroup>
  );
}

export const examplesB: Record<string, ComponentType> = {
  'header-and-section': HeaderAndSection,
  'sheet-header-close': SheetHeaderClose,
  'back-and-pager': BackAndPager,
  'warning-banner': WarningBannerExample,
  'choice-sheet': ChoiceSheetExample,
  'toast-swipe': ToastSwipe,
  'list-row': ListRowExample,
  'group-row-remove': GroupRowRemove,
  'note-rows': NoteRows,
  press: PressExample,
  reveal: RevealExample,
  breathing: BreathingExample,
  highlight: HighlightExample,
  facts: Facts,
  spinner: SpinnerExample,
  'empty-state-play': EmptyStatePlay,
  'empty-state-picture': EmptyStatePicture,
};
