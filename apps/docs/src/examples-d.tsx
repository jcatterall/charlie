import {
  AutoSaveField, Block, BlockTitle, Button, Chevron, Divider, FigureCard, GroupRow, Grow, Header, Hint, ListGroup, Mark, MarkBadge, Row, Screen, Section, Segmented, SettingRow,
  Stack, SwitchRow, Text, TextField, useToast,
} from '@jcatterall/charlie';
import { useState, type ComponentType } from 'react';
import { View } from 'react-native';

/** A real `Screen`, given a phone's height because a docs page has none to fill. */
function ScreenExample() {
  return (
    <View style={{ height: 420 }}>
      <Screen>
        <Header title="Garden" subtitle="12 plants" right={<Button label="Add" size="sm" onPress={() => {}} />} />
        <Block area="milk" label="Watering, 3 due today" onPress={() => {}}>
          <BlockTitle area="milk" title="Watering" />
          <Text variant="number">3</Text>
          <Text tone="muted">Due today</Text>
        </Block>
        <ListGroup>
          <GroupRow title="Basil" subtitle="Kitchen window" area="pea" onPress={() => {}} />
          <GroupRow title="Fern" subtitle="Hallway" area="pea" onPress={() => {}} />
          <GroupRow title="Tomatoes" subtitle="Greenhouse" area="pea" onPress={() => {}} />
        </ListGroup>
      </Screen>
    </View>
  );
}

const DUE = ['Basil', 'Fern', 'Tomatoes'];

function OneScreen() {
  const toast = useToast();
  const [due, setDue] = useState(DUE);
  const done = DUE.length - due.length;
  const water = (name: string) => {
    setDue((all) => all.filter((p) => p !== name));
    toast({ message: `${name} watered`, area: 'milk', undo: () => setDue((all) => DUE.filter((p) => p === name || all.includes(p))) });
  };
  return (
    <Stack gap="lg">
      <Header title="Watering" right={<Button label="Add" size="sm" onPress={() => toast({ message: 'A new plant would open' })} />} />
      <FigureCard title="This week" value={String(21 + done)} comparison="Was 19" direction="up" area="milk" />
      <Section title="Due today">
        {due.length ? (
          <ListGroup>
            {due.map((name) => <GroupRow key={name} title={name} area="milk" label={`Water ${name}`} chevron={false} onPress={() => water(name)} />)}
          </ListGroup>
        ) : <Text tone="muted">Nothing due today</Text>}
      </Section>
    </Stack>
  );
}

function SectionExample() {
  return (
    <Section title="Due today" action={<Button label="See all" kind="quiet" size="sm" onPress={() => {}} />}>
      <ListGroup>
        <GroupRow title="Water the basil" subtitle="Kitchen window" area="milk" onPress={() => {}} />
        <GroupRow title="Mist the fern" subtitle="Hallway" area="mint" onPress={() => {}} />
      </ListGroup>
    </Section>
  );
}

function GroupRowExample() {
  return (
    <ListGroup>
      <GroupRow title="Basil" subtitle="Every 3 days" area="milk" onPress={() => {}} />
      <GroupRow title="Tomatoes" subtitle="Greenhouse" value="Today" area="marmalade" onPress={() => {}} />
      <GroupRow title="Fern" subtitle="Nothing to open, so no arrow" area="pea" />
    </ListGroup>
  );
}

function StackRow() {
  const [items, setItems] = useState(['Twine']);
  const [item, setItem] = useState('');
  const add = () => {
    if (!item.trim()) return;
    setItems([...items, item.trim()]);
    setItem('');
  };
  return (
    <Stack gap="sm">
      <Text variant="heading">Shopping list</Text>
      <Row>
        <Grow><TextField title="Item" optional value={item} onChange={setItem} onSubmit={add} /></Grow>
        <Button label="Add" size="sm" onPress={add} />
      </Row>
      <Text tone="muted">{items.join(' · ')}</Text>
    </Stack>
  );
}

function HintExample() {
  const [on, setOn] = useState(true);
  return (
    <Stack gap="sm">
      <SwitchRow label="Reminders" value={on} onChange={setOn} />
      <Hint>A notification when a plant is due, once a day at most.</Hint>
    </Stack>
  );
}

function DividerExample() {
  return (
    <Stack>
      <Button label="Take photo" icon="camera" onPress={() => {}} />
      <Divider label="or" />
      <Button label="Choose from library" kind="secondary" onPress={() => {}} />
    </Stack>
  );
}

function SettingRowExample() {
  const [length, setLength] = useState<'cm' | 'in'>('cm');
  const [heat, setHeat] = useState<'c' | 'f'>('c');
  return (
    <Stack gap="xs">
      <SettingRow label="Length"><Segmented options={[['cm', 'cm'], ['in', 'inches']]} value={length} onChange={setLength} /></SettingRow>
      <SettingRow label="Temperature"><Segmented options={[['c', '°C'], ['f', '°F']]} value={heat} onChange={setHeat} /></SettingRow>
    </Stack>
  );
}

function AutoSaveFieldExample() {
  const [saved, setSaved] = useState('Back garden');
  return (
    <Stack gap="sm">
      <AutoSaveField title="Garden name" initial={saved} onSave={setSaved} />
      <Hint>{`Saved as “${saved}”. Change it, then tap away.`}</Hint>
    </Stack>
  );
}

function BlockTitleExample() {
  return (
    <Stack>
      <Block area="butter" label="Sunlight, 6 hours today" onPress={() => {}}>
        <BlockTitle area="butter" title="Sunlight" right={<Chevron />} />
        <Text variant="heading">6h today</Text>
      </Block>
      <Block area="milk">
        <BlockTitle area="milk" title="Watering" right={<Button label="Log" size="sm" onPress={() => {}} />} />
        <Text variant="heading">2h ago</Text>
      </Block>
    </Stack>
  );
}

function MarkExample() {
  return (
    <Stack>
      <Row gap="lg">
        <Mark area="milk" size={18} />
        <Mark area="pea" size={32} />
        <Mark area="marmalade" size={56} />
        <Mark area="lilac" size={88} />
      </Row>
      <Row><MarkBadge area="milk" /><Text variant="bodyStrong">Watering</Text></Row>
      <Row><MarkBadge area="pea" /><Text variant="bodyStrong">Pruning</Text></Row>
    </Stack>
  );
}

export const examplesD: Record<string, ComponentType> = {
  screen: ScreenExample,
  'one-screen': OneScreen,
  section: SectionExample,
  'group-row': GroupRowExample,
  'stack-row': StackRow,
  hint: HintExample,
  divider: DividerExample,
  'setting-row': SettingRowExample,
  'auto-save-field': AutoSaveFieldExample,
  'block-title': BlockTitleExample,
  mark: MarkExample,
};
