import {
  addCard, Block, BlockCard, BlockGrid, BlockTitle, Button, ChartLegend, EditBar, GroupRow, hiddenCards, ListCard, Mark, MarkBadge, MiniBars, moveCard, orderCards, packCards,
  removeCard, resizeCard, Row, Stack, Text, useToast, space, type Area, type CardSize, type GridCard,
} from '@jcatterall/charlie';
import { useState, type ComponentType, type ReactNode } from 'react';
import { View } from 'react-native';

/** A plain wrapping row of examples. */
function Wrap({ children, gap = space.sm }: { children: ReactNode; gap?: number }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap, alignItems: 'center' }}>{children}</View>;
}

function BlockActions() {
  const toast = useToast();
  const say = (message: string) => () => toast({ message });
  return (
    <Wrap gap={space.md}>
      <Block area="pea" width={240} label="Seed trays, 4 sown" hint="Opens seed trays" onPress={say('Opened seed trays')} onLongPress={say('Editing cards')}
        actions={[{ label: 'Add tray', onPress: say('Tray added') }, { label: 'Edit cards', onPress: say('Editing cards') }]}>
        <BlockTitle area="pea" title="Seed trays" right={<Button label="Add" size="sm" kind="secondary" onPress={say('Tray added')} />} />
        <Text variant="heading">4 sown</Text>
        <Text variant="secondary" tone="muted">A screen reader offers Add tray and Edit cards</Text>
      </Block>
      <Block area="butter" width={240} label="Sun today: 6 hours, more than yesterday's 4">
        <BlockTitle area="butter" title="Sun today" />
        <Text variant="heading">6h</Text>
        <Text variant="secondary" tone="muted">No tap: one stop, read by its label</Text>
      </Block>
    </Wrap>
  );
}

function BlockDot() {
  return (
    <Stack>
      <Wrap gap={space.md}>
        <Block area="heather" width={220} shape="dot">
          <BlockTitle area="heather" shape="dot" title="Pond check" />
          <Text variant="heading">Sat, 10:00</Text>
          <Text variant="secondary" tone="muted">No picture, so no corner shape</Text>
        </Block>
        <Block area="heather" width={220}>
          <BlockTitle area="heather" title="Compost" />
          <Text variant="heading">Sun, 09:00</Text>
          <Text variant="secondary" tone="muted">{"The area's own shape"}</Text>
        </Block>
      </Wrap>
      <Row gap="lg">
        <Row gap="xs"><Mark area="heather" shape="dot" size={18} /><Text variant="secondary">Mark</Text></Row>
        <Row gap="xs"><MarkBadge area="heather" shape="dot" /><Text variant="secondary">MarkBadge</Text></Row>
      </Row>
    </Stack>
  );
}

function ChartLegendExample() {
  return (
    <ChartLegend items={[
      { label: 'Watered', area: 'milk' },
      { label: 'Fed', area: 'marmalade' },
      { label: 'Sown', area: 'pea' },
      { label: 'Average', mark: 'dash' },
      { label: 'Now', mark: 'line' },
    ]} />
  );
}

const RAIN = [['M', 0], ['T', 4], ['W', 10], ['T', 2], ['F', 0], ['S', 6], ['S', 1]] as const;

function MiniBarsExample() {
  return (
    <BlockCard size="full" area="milk" title="Rain" value="23 mm" detail="This week" label="Rain: 23 mm this week" onPress={() => {}} hint="Opens the weather"
      wide={<MiniBars area="milk" bars={RAIN.map(([label, amount]) => ({ label, amount }))}
        label="Rain by day: Monday none, Tuesday 4 mm, Wednesday 10 mm, Thursday 2 mm, Friday none, Saturday 6 mm, Sunday 1 mm" />} />
  );
}

function BlockCardExample() {
  const [running, setRunning] = useState(true);
  return (
    <Stack>
      <Row align="stretch">
        <View style={{ flex: 1 }}>
          <BlockCard size="half" area="milk" title="Watering" value="2h ago" detail="3 times today" label="Watering: 2 hours ago, 3 times today" onPress={() => {}} hint="Opens watering" />
        </View>
        <View style={{ flex: 1 }}>
          <BlockCard size="half" area="apricot" title="Timer" value={running ? '12 min' : 'Stopped'} detail={running ? 'Running' : 'Tap Start to time it'} outlined={running}
            label={running ? 'Timer: running, 12 minutes' : 'Timer: stopped'} onPress={() => {}}
            action={running
              ? { label: 'Stop', strong: true, onPress: () => setRunning(false), accessibilityLabel: 'Stop timer' }
              : { label: 'Start', onPress: () => setRunning(true), accessibilityLabel: 'Start timer' }} />
        </View>
      </Row>
      <BlockCard size="full" area="pea" title="Sowing" value="12 trays" detail="Usually 9 by now" label="Sowing: 12 trays, usually 9 by now. Last 08:10, next Fri"
        facts={[{ label: 'Last', value: '08:10' }, { label: 'Next', value: 'Fri' }]} onPress={() => {}} />
    </Stack>
  );
}

function ListCardExample() {
  const card = (size: CardSize) => (
    <ListCard size={size} title="Tasks" link={{ label: 'All', spoken: "All of this week's tasks", onPress: () => {} }} value="3 left" detail="Next: feed the tomatoes">
      <GroupRow title="Feed the tomatoes" area="marmalade" onPress={() => {}} />
      <GroupRow title="Water the basil" area="milk" onPress={() => {}} />
    </ListCard>
  );
  return <Stack><View style={{ width: '48%' }}>{card('half')}</View>{card('full')}</Stack>;
}

/*
 * A small live grid. The docs app wraps every page in a GestureHandlerRootView (docs-ui/Providers.tsx) and
 * react-native-sortables is installed at the root, so the grid draws on the web as on a phone. The docs page is not a
 * charlie Screen, so the page does not scroll by itself while a card is dragged, and the EditBar sits under the grid
 * rather than docked at the foot.
 */
type CardId = 'water' | 'sun' | 'sown' | 'rain' | 'tasks';
const ALL: CardId[] = ['water', 'sun', 'sown', 'rain', 'tasks'];
const CARD: Record<CardId, { title: string; area: Area; value: string; detail: string; size: CardSize }> = {
  water: { title: 'Watering', area: 'milk', value: '2h ago', detail: '3 times today', size: 'half' },
  sun: { title: 'Sun', area: 'butter', value: '6h', detail: 'Up to 16:40', size: 'half' },
  sown: { title: 'Sowing', area: 'pea', value: '12 trays', detail: 'Usually 9', size: 'half' },
  rain: { title: 'Rain', area: 'mint', value: '23 mm', detail: 'This week', size: 'full' },
  tasks: { title: 'Tasks', area: 'lilac', value: '3 left', detail: 'Next: feed tomatoes', size: 'half' },
};
const START: GridCard<CardId>[] = [{ id: 'water', size: 'half' }, { id: 'sun', size: 'half' }, { id: 'rain', size: 'full' }];

function GridCardFor({ id, size }: GridCard<CardId>) {
  const c = CARD[id];
  return (
    <BlockCard size={size} area={c.area} title={c.title} value={c.value} detail={c.detail} label={`${c.title}: ${c.value}, ${c.detail}`} onPress={() => {}}
      wide={id === 'rain' ? <MiniBars area={c.area} bars={RAIN.map(([label, amount]) => ({ label, amount }))} label="Rain by day: most on Wednesday, 10 mm" /> : undefined} />
  );
}

function BlockGridExample() {
  const [cards, setCards] = useState(START);
  const [editing, setEditing] = useState(false);
  const save = (next: GridCard<CardId>[]) => setCards(packCards(next));
  const asId = (key: string) => key as CardId;
  return (
    <Stack>
      <Row>
        <Text variant="secondary" tone="muted" style={{ flex: 1 }}>{editing ? 'Drag a card, or use its corner badges.' : 'Press and hold a card to edit.'}</Text>
        {editing ? null : <Button label="Edit" kind="secondary" size="sm" onPress={() => setEditing(true)} />}
      </Row>
      <BlockGrid editing={editing} onEdit={() => setEditing(true)}
        onMove={(from, to) => save(moveCard(cards, from, to))}
        onOrder={(keys) => save(orderCards(cards, keys))}
        onResize={(key) => save(resizeCard(cards, asId(key)))}
        onRemove={(key) => save(removeCard(cards, asId(key)))}
        items={cards.map((c) => ({ key: c.id, size: c.size, label: CARD[c.id].title, children: <GridCardFor {...c} />, resizable: c.id !== 'rain' }))} />
      {editing ? (
        <View style={{ marginHorizontal: -space.lg }}>
          <EditBar add={hiddenCards(ALL, cards).map((id) => ({ key: id, label: CARD[id].title }))}
            onAdd={(key) => save(addCard(cards, asId(key), CARD[asId(key)].size))}
            onReset={() => setCards(START)} onDone={() => setEditing(false)} />
        </View>
      ) : null}
    </Stack>
  );
}

export const examplesC: Record<string, ComponentType> = {
  'block-actions': BlockActions,
  'block-dot': BlockDot,
  'chart-legend': ChartLegendExample,
  'mini-bars': MiniBarsExample,
  'block-card': BlockCardExample,
  'list-card': ListCardExample,
  'block-grid': BlockGridExample,
};
