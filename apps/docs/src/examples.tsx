import {
  ActionSheet, AreaPicker, Avatar, AvatarStack, BackButton, BarChart, Block, BlockTitle, Button, CanList, Card, ChartLegend, ChoiceList, Chip, ChipGroup, createTheme, DayPicker, DayTable, defaultTheme,
  Disclosure, EmptyState, Fact, FactRow, FigureCard, FormError, GroupRow, Header, ICONS, Icon, IconButton, IconLine, LineChart, ListGroup, ListRow, Mark, MarkBadge, MenuTile, Meter, MonthGrid,
  MoreButton, Notice, Pager, PeopleCard, PhotoGrid, PhotoTile, RangeBar, Row, SearchField, Segmented, SHAPE_NAMES, ShapePicker, SheetArea, SheetHeader, Skeleton, SplitBar, Stack, StepList, Stepper, StepperRow, SwitchRow,
  swatches, Tag, Text, TextField, ThemeProvider, Tile, Timeline, TimelineItem, TimelineNow, ToastBar, useToast, WeekStrip, radius, space, useColors,
  type IconName, type SwatchName, type TypeVariant,
} from '@jcatterall/charlie';
import { useState, type ComponentProps, type ComponentType, type ReactNode } from 'react';
import { View } from 'react-native';

import { Verdict } from './docs-ui/Verdict';
import { examplesA } from './examples-a';
import { examplesB } from './examples-b';
import { examplesC } from './examples-c';
import { examplesD } from './examples-d';
import { siteTheme } from './site/siteTheme';

/** A theme with every swatch as an area, to show them all. */
const everySwatch = createTheme({
  name: 'Every swatch',
  areas: Object.fromEntries((Object.keys(swatches) as SwatchName[]).map((name, i) => [name, { shape: SHAPE_NAMES[i % SHAPE_NAMES.length], label: name, ...swatches[name] }])),
});

/** A plain wrapping row of examples. */
function Wrap({ children, gap = space.sm }: { children: ReactNode; gap?: number }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap, alignItems: 'center' }}>{children}</View>;
}

/** Two halves side by side, each in one scheme, so light and dark can be compared. */
function BothSchemes({ children }: { children: ReactNode }) {
  return (
    <Wrap gap={space.md}>
      {(['light', 'dark'] as const).map((scheme) => (
        <ThemeProvider key={scheme} theme={defaultTheme} scheme={scheme}><SchemePanel label={scheme === 'light' ? 'Light' : 'Dark'}>{children}</SchemePanel></ThemeProvider>
      ))}
    </Wrap>
  );
}

function SchemePanel({ label, children }: { label?: string; children: ReactNode }) {
  const color = useColors();
  return (
    <View style={{ flex: 1, minWidth: 260, padding: space.md, gap: space.sm, borderRadius: radius.md, backgroundColor: color.bg, borderWidth: 1, borderColor: color.line }}>
      {label ? <Text variant="caption" tone="muted">{label}</Text> : null}
      {children}
    </View>
  );
}

function ButtonKinds() {
  return (
    <Stack>
      <Button label="Save plant" onPress={() => {}} />
      <Wrap>
        <Button label="Add photo" kind="secondary" size="sm" onPress={() => {}} />
        <Button label="Cancel" kind="quiet" size="sm" onPress={() => {}} />
        <Button label="Delete plant" kind="danger" size="sm" onPress={() => {}} />
        <Button label="Delete" kind="destructive" size="sm" onPress={() => {}} />
        <Button label="Done" kind="ok" size="sm" onPress={() => {}} />
        <Button label="Not now" size="sm" disabled onPress={() => {}} />
      </Wrap>
    </Stack>
  );
}

function ButtonLoading() {
  const [saving, setSaving] = useState(false);
  const save = () => { setSaving(true); setTimeout(() => setSaving(false), 2000); };
  return (
    <Stack>
      <Button label="Save plant" loading={saving} onPress={save} />
      <Wrap>
        <Button label="Saving" loading onPress={() => {}} />
        <Button label="Add" kind="secondary" size="sm" loading onPress={() => {}} />
      </Wrap>
    </Stack>
  );
}

function Chips() {
  const [picked, setPicked] = useState('Small');
  return (
    <Stack>
      <ChipGroup>{['Small', 'Medium', 'Large'].map((l) => <Chip key={l} label={l} selected={picked === l} onPress={() => setPicked(l)} />)}</ChipGroup>
      <SheetArea.Provider value="pea">
        <Text variant="caption" tone="muted">On a sheet with an area</Text>
        <ChipGroup>{['Small', 'Medium', 'Large'].map((l) => <Chip key={l} label={l} selected={picked === l} onPress={() => setPicked(l)} />)}</ChipGroup>
      </SheetArea.Provider>
    </Stack>
  );
}

function SegmentedExample() {
  const [value, setValue] = useState<'day' | 'week' | 'month'>('week');
  return <Segmented options={[['day', 'Day'], ['week', 'Week'], ['month', 'Month']]} value={value} onChange={setValue} />;
}

function TextVariants() {
  const variants: TypeVariant[] = ['title', 'heading', 'body', 'bodyStrong', 'secondary', 'section', 'caption', 'number'];
  return <Stack gap="sm">{variants.map((v) => <Text key={v} variant={v}>{v === 'number' ? '1,284' : v}</Text>)}</Stack>;
}

function CardExample() {
  return (
    <Card style={{ gap: space.sm }}>
      <Text variant="heading">This week</Text>
      <FactRow><Fact label="Waterings" value="24" detail="Was 19" /><Fact label="Longest gap" value="2 days" /></FactRow>
    </Card>
  );
}

/** The same card in Soft Blocks and in a theme with other corners and a card shadow, with each of Card's options. */
const shadowed = {
  ...siteTheme,
  name: 'Shadowed',
  radius: { ...siteTheme.radius, lg: 18 },
  elevation: { ...siteTheme.elevation, card: { boxShadow: '0 1px 3px rgb(0 0 0 / 0.08), 0 4px 12px rgb(0 0 0 / 0.08)' } },
};

function CardOptions() {
  const sample = (title: string, props: Partial<ComponentProps<typeof Card>>) => (
    <Card {...props} style={{ gap: space.xs, minWidth: 150 }}>
      <Text variant="bodyStrong">{title}</Text>
      <Text variant="secondary" tone="muted">Kitchen window</Text>
    </Card>
  );
  return (
    <Stack gap="lg">
      <Wrap gap={space.md}>
        {sample('Default', {})}
        {sample('tone="fill"', { tone: 'fill' })}
        {sample('outlined', { outlined: true, tone: 'fill' })}
      </Wrap>
      <ThemeProvider theme={shadowed}>
        <Wrap gap={space.md}>
          {sample('A card shadow', {})}
          {sample('elevation="none"', { elevation: 'none' })}
        </Wrap>
      </ThemeProvider>
    </Stack>
  );
}

function Blocks() {
  return (
    <Stack>
      <Block area="milk" onPress={() => {}} label="Water, 2h ago" hint="Opens watering">
        <BlockTitle area="milk" title="Water" />
        <Text variant="heading">2h ago</Text>
        <Text variant="secondary" tone="muted">3 times today</Text>
      </Block>
      <Block area="lilac" soft>
        <BlockTitle area="lilac" title="Next frost" />
        <Text variant="heading">Around 4 Nov</Text>
        <Text variant="secondary" tone="muted">A guess, so the paler block</Text>
      </Block>
      <Block area="pea" outlined>
        <BlockTitle area="pea" title="Running" />
        <Text variant="heading">14m</Text>
        <Text variant="secondary" tone="muted">Outlined, not only coloured</Text>
      </Block>
    </Stack>
  );
}

function Marks() {
  return (
    <Wrap gap={space.lg}>
      {defaultTheme.areaNames.map((area) => (
        <View key={area} style={{ alignItems: 'center', gap: space.xs, width: 84 }}>
          <MarkBadge area={area} size={48} />
          <Text variant="caption" tone="muted">{defaultTheme.areas[area].label}</Text>
          <Text variant="caption" tone="muted">{String(defaultTheme.areas[area].shape)}</Text>
        </View>
      ))}
    </Wrap>
  );
}

function Swatches() {
  const [scheme, setScheme] = useState<'light' | 'dark'>('light');
  return (
    <Stack>
      <Segmented options={[['light', 'Light'], ['dark', 'Dark']]} value={scheme} onChange={setScheme} />
      <ThemeProvider theme={everySwatch} scheme={scheme}>
        <SchemePanel>
          <Wrap>
            {everySwatch.areaNames.map((area) => (
              <View key={area} style={{ flexGrow: 1, flexBasis: 118 }}>
                <Block area={area as never}>
                  <Row gap="xs"><Mark area={area as never} size={18} /><Text variant="section">{area}</Text></Row>
                  <Text variant="caption" tone="muted">{everySwatch.areas[area][scheme].block}</Text>
                </Block>
              </View>
            ))}
          </Wrap>
        </SchemePanel>
      </ThemeProvider>
    </Stack>
  );
}

function ListGroupExample() {
  return (
    <ListGroup>
      <GroupRow title="Watering" subtitle="Every 3 days" area="milk" onPress={() => {}} />
      <GroupRow title="Pruning" subtitle="Every spring" area="pea" onPress={() => {}} onRemove={() => {}} />
      <ListRow label="Started" value="2 Nov" detail="Mon, 08:00" />
    </ListGroup>
  );
}

/** A drawn stand-in for a photo, so the examples need no network. */
const LEAVES = require('../assets/leaves.png');

function ListPhotos() {
  return (
    <ListGroup>
      <GroupRow title="Basil" subtitle="Sown 2 May" image={LEAVES} area="pea" onPress={() => {}} />
      <GroupRow title="Fern" subtitle="No photo yet" image={null} area="pea" onPress={() => {}} />
      <GroupRow title="Moss" subtitle="No photo yet, and no area" image={null} onPress={() => {}} />
    </ListGroup>
  );
}

function ListTrailing() {
  const toast = useToast();
  return (
    <ListGroup>
      <GroupRow title="Basil" subtitle="Tap the row to add" area="pea" chevron={false} label="Add basil" onPress={() => toast({ message: 'Basil added', area: 'pea' })} />
      <GroupRow title="Fern" subtitle="Tap the row to open" image={LEAVES} area="pea" onPress={() => {}}
        trailing={<Button label="Add" size="sm" kind="secondary" accessibilityLabel="Add fern" onPress={() => toast({ message: 'Fern added', area: 'pea' })} />} />
    </ListGroup>
  );
}

function MoreButtonExample() {
  return (
    <Stack>
      <ListGroup>
        <GroupRow title="Basil" subtitle="Every 3 days" area="milk" onPress={() => {}} />
        <GroupRow title="Fern" subtitle="Every week" area="milk" onPress={() => {}} />
      </ListGroup>
      <MoreButton label="Add plant" onPress={() => {}} />
      <MoreButton label="View more" icon="more" accessibilityLabel="View more plants" onPress={() => {}} />
    </Stack>
  );
}

function MenuTiles() {
  return (
    <Stack>
      <MenuTile icon="note" title="Notes" line="3 this week" area="butter" onPress={() => {}} />
      <MenuTile icon="calendar" title="Calendar" line="Next: seed swap, Sat 10:00" area="lilac" onPress={() => {}} />
      <MenuTile icon="settings" title="Settings" line="Units and reminders" onPress={() => {}} />
    </Stack>
  );
}

function PhotoTiles() {
  return (
    <Stack gap="xl">
      <PhotoGrid>
        <PhotoTile source={LEAVES} title="Basil" subtitle="Sown 2 May" area="pea" onPress={() => {}} />
        <PhotoTile source={null} title="Fern" subtitle="No photo yet" area="pea" onPress={() => {}} />
        <PhotoTile source={null} title="Moss" subtitle="No photo, no area" />
      </PhotoGrid>
      <PhotoTile source={null} title="Greenhouse" subtitle="The large size, at 16 to 9" area="milk" aspect={16 / 9} size="lg" />
    </Stack>
  );
}

function EmptyStateExample() {
  return <EmptyState art="round" area="apricot" title="No routines yet" line="Anything that comes round again." action={{ label: 'Add routine', onPress: () => {} }} />;
}

function Toast() {
  const toast = useToast();
  return (
    <Stack>
      <ToastBar message="Entry saved" detail="Basil, 120 ml" area="milk" actions={[{ label: 'Undo', onPress: () => {} }]} />
      <View style={{ alignSelf: 'flex-start' }}>
        <Button label="Show a toast" size="sm" kind="secondary" onPress={() => toast({ message: 'Entry saved', area: 'milk', undo: () => toast({ message: 'Undone' }) })} />
      </View>
    </Stack>
  );
}

function StepListExample() {
  return <StepList area="butter" steps={['Open Settings', 'Tap Export', 'Choose a spreadsheet']} />;
}

function IconLineExample() {
  return (
    <Stack gap="xs">
      <IconLine icon="calendar" text="Seed swap at 14:00" onPress={() => {}} />
      <IconLine area="pea" text="Pruning due today" />
    </Stack>
  );
}

function StepperExample() {
  const [amount, setAmount] = useState(120);
  const [every, setEvery] = useState(3);
  return (
    <Stack>
      <Stepper value={String(amount)} unit="ml" label="Water" onMinus={() => setAmount((a) => Math.max(0, a - 10))} onPlus={() => setAmount((a) => a + 10)} />
      <StepperRow label="Every" value={String(every)} unit="days" onMinus={() => setEvery((e) => Math.max(1, e - 1))} onPlus={() => setEvery((e) => e + 1)} />
    </Stack>
  );
}

function TextFieldExample() {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  return (
    <Stack>
      <TextField title="Name" value={name} onChange={setName} kind="name" />
      <TextField title="Note" optional value={note} onChange={setNote} multiline />
    </Stack>
  );
}

function SwitchRowExample() {
  const [on, setOn] = useState(true);
  return <SwitchRow label="Reminders" detail="At 08:00" value={on} onChange={setOn} />;
}

function SkeletonExample() {
  return <Stack><Skeleton height={104} card /><Skeleton lines={3} /></Stack>;
}

function Tags() {
  return <Wrap><Tag label="New" /><Tag label="Due today" area="pea" /><Tag label="Shared" area="heather" /></Wrap>;
}

function ChoiceListExample() {
  const [value, setValue] = useState<'csv' | 'zip'>('csv');
  return <ChoiceList options={[['csv', 'Spreadsheet'], ['zip', 'Archive', 'Photos included']]} value={value} onChange={setValue} />;
}

function Tiles() {
  const [picked, setPicked] = useState<string | null>('Wet');
  return (
    <Row>
      {['Wet', 'Dry'].map((t) => <Tile key={t} title={t} area="milk" fill selected={picked === t} onPress={() => setPicked(t)} />)}
      <Tile title="Log" area="marmalade" fill onPress={() => {}} />
    </Row>
  );
}

function AreaShapePickers() {
  const [colour, setColour] = useState<'milk' | 'pea' | 'lilac' | 'marmalade' | 'mint'>('pea');
  const [shape, setShape] = useState<(typeof SHAPE_NAMES)[number] | 'dot'>('leaf');
  return (
    <Stack>
      <AreaPicker value={colour} onChange={setColour} options={[['milk', 'Blue'], ['pea', 'Green'], ['lilac', 'Lilac'], ['marmalade', 'Orange'], ['mint', 'Mint']]} />
      <ShapePicker value={shape} area={colour} onChange={setShape} options={[['dot', 'No picture'], ...SHAPE_NAMES.map((s): [typeof s, string] => [s, s[0]!.toUpperCase() + s.slice(1)])]} />
    </Stack>
  );
}

function TilesPhoto() {
  const [picked, setPicked] = useState<string | null>('Basil');
  return (
    <Row>
      <Tile title="Basil" subtitle="Herb" image={LEAVES} fill selected={picked === 'Basil'} onPress={() => setPicked('Basil')} />
      <Tile title="Fern" subtitle="No photo yet" image={null} fill selected={picked === 'Fern'} onPress={() => setPicked('Fern')} />
    </Row>
  );
}

function SheetHeaderExample() {
  return (
    <Stack>
      <SheetArea.Provider value="milk"><SheetHeader title="Watering" subtitle="Last: 250 ml, 08:10" onClose={() => {}} /></SheetArea.Provider>
      <SheetHeader title="Settings" onClose={() => {}} />
    </Stack>
  );
}

/** A chip that shows its choice by colour alone, drawn here only to show what not to do. */
function ColourOnlyChip({ label, chosen }: { label: string; chosen?: boolean }) {
  const color = useColors();
  return (
    <View style={{ minHeight: 40, paddingHorizontal: space.lg, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: chosen ? color.milk : color.surface }}>
      <Text variant="section">{label}</Text>
    </View>
  );
}

function DoDontColour() {
  return (
    <Wrap gap={space.md}>
      <Verdict good>
        <ChipGroup><Chip label="Small" selected onPress={() => {}} /><Chip label="Large" onPress={() => {}} /></ChipGroup>
        <Text variant="secondary" tone="muted">The chosen chip is filled, outlined and announced as selected.</Text>
      </Verdict>
      <Verdict good={false}>
        <Wrap><ColourOnlyChip label="Small" chosen /><ColourOnlyChip label="Large" /></Wrap>
        <Text variant="secondary" tone="muted">Only a tint marks the choice, so about 1 man in 12 cannot see it.</Text>
      </Verdict>
    </Wrap>
  );
}

function Icons() {
  return (
    <Wrap gap={space.md}>
      {(Object.keys(ICONS) as IconName[]).map((name) => (
        <View key={name} style={{ alignItems: 'center', gap: space.xs, width: 76 }}>
          <Icon name={name} size={22} />
          <Text variant="caption" tone="muted">{name}</Text>
        </View>
      ))}
    </Wrap>
  );
}

function DarkMode() {
  return (
    <BothSchemes>
      <Block area="milk"><BlockTitle area="milk" title="Water" /><Text variant="heading">2h ago</Text><Text variant="secondary" tone="muted">3 times today</Text></Block>
      <Button label="Water basil" onPress={() => {}} />
    </BothSchemes>
  );
}

const WEEK = [
  { key: 'mon', label: 'Mon', long: 'Monday 2 November', amount: 3 },
  { key: 'tue', label: 'Tue', long: 'Tuesday 3 November', amount: 5 },
  { key: 'wed', label: 'Wed', long: 'Wednesday 4 November', amount: 0 },
  { key: 'thu', label: 'Thu', long: 'Thursday 5 November', amount: 4 },
  { key: 'fri', label: 'Fri', long: 'Friday 6 November', amount: 2 },
  { key: 'sat', label: 'Sat', long: 'Saturday 7 November', amount: 6 },
  { key: 'sun', label: 'Today', long: 'Today so far', amount: 1, partial: true },
];
const waterings = (n: number) => (n === 0 ? 'none' : `${n} ${n === 1 ? 'watering' : 'waterings'}`);
const WEEK_BARS = WEEK.map((d) => ({ ...d, detail: `${d.long}, ${waterings(d.amount)}` }));

function FigureCardExample() {
  return (
    <Stack>
      <FigureCard title="Waterings" value="24" unit="this week" comparison="Was 19" direction="up" area="milk"
        facts={[{ label: 'Longest gap', value: '2 days' }, { label: 'Last', value: 'Today, 08:10' }]} onPress={() => {}} hint="Opens watering" />
      <Row>
        <FigureCard fill title="Sown" value="12" comparison="Usually 9" direction="up" area="pea" />
        <FigureCard fill title="Harvested" value="3 kg" comparison="About the same" direction="same" area="marmalade" />
      </Row>
      <FigureCard title="Next frost" value="Around 4 Nov" comparison="A guess, so the paler block" area="lilac" soft />
      <FigureCard title="Plants" value="31" comparison="Not enough history yet" />
    </Stack>
  );
}

function MeterExample() {
  const [done, setDone] = useState(3);
  return (
    <Card style={{ gap: space.md }}>
      <Meter label="Beds weeded" value={done} goal={5} text={`${done} of 5`} area="pea" />
      <Meter label="Seed trays filled" value={7} goal={6} text="7 of 6" />
      <Wrap>
        <Button label="One fewer" kind="secondary" size="sm" onPress={() => setDone((d) => Math.max(0, d - 1))} />
        <Button label="One more" kind="secondary" size="sm" onPress={() => setDone((d) => d + 1)} />
      </Wrap>
    </Card>
  );
}

function SplitBarExample() {
  return (
    <Card>
      <SplitBar parts={[
        { label: 'Indoor', amount: 9, detail: '9 plants', area: 'milk' },
        { label: 'Greenhouse', amount: 5, detail: '5 plants', area: 'marmalade' },
        { label: 'Outdoor', amount: 3, detail: '3 plants', area: 'pea' },
      ]} />
    </Card>
  );
}

function BarChartExample() {
  return (
    <Card style={{ gap: space.sm }}>
      <Row gap="sm"><MarkBadge area="milk" /><Text variant="bodyStrong">Waterings a day</Text></Row>
      <BarChart area="milk" average={3.3} bars={WEEK_BARS} />
      <ChartLegend items={[{ label: 'Watered', area: 'milk' }, { label: 'Average', mark: 'dash' }]} />
    </Card>
  );
}

const HEIGHTS = [[0, 4, 'Sun 3 May'], [6, 9, 'Sat 9 May'], [15, 21, 'Mon 18 May'], [18, 26, 'Thu 21 May'], [19, 27, 'Fri 22 May'], [40, 74, 'Fri 12 June'], [52, 96, 'Wed 24 June']] as const;
const everyNth = <T,>(all: T[], most: number) => all.filter((_, i) => i % Math.ceil(all.length / most) === 0);

function LineChartExample() {
  return (
    <Card style={{ gap: space.sm }}>
      <Row gap="sm"><MarkBadge area="pea" /><Text variant="bodyStrong">Sunflower height</Text></Row>
      <LineChart area="pea" unit="cm" xFrom={0} xTo={56} xTitle="Weeks from sowing"
        xTicks={(most) => everyNth([0, 1, 2, 3, 4, 5, 6, 7, 8].map((w) => ({ at: w * 7, label: String(w) })), most)}
        yTicks={(most) => (most > 5 ? [0, 20, 40, 60, 80, 100] : [0, 50, 100])}
        points={HEIGHTS.map(([day, cm, date]) => ({ key: date, x: day, y: cm, detail: `${date}: ${cm} cm` }))} />
    </Card>
  );
}

const TABLE_DAYS = [['Today', 'Wednesday 9 December so far', 1, '2h 10m', '2 hours 10 minutes'], ['Tue 8', 'Tuesday 8 December', 3, '13h 37m', '13 hours 37 minutes'],
  ['Mon 7', 'Monday 7 December', 0, '4h', '4 hours'], ['Sun 6', 'Sunday 6 December', null, '', '']] as const;

function DayTableExample() {
  return (
    <DayTable columns={[{ key: 'water', label: 'Water', area: 'milk' }, { key: 'sun', label: 'Sun', area: 'butter', wide: true }]}
      rows={TABLE_DAYS.map(([label, long, waterings, sun, sunSaid]) => ({
        key: label, label, note: label === 'Today' ? 'so far' : undefined, onPress: () => {},
        none: waterings === null ? 'Nothing noted' : undefined,
        cells: [{ text: String(waterings), muted: waterings === 0 }, { text: sun }],
        spoken: waterings === null ? `${long}: nothing noted` : `${long}: ${waterings} ${waterings === 1 ? 'watering' : 'waterings'}, ${sunSaid} of sun`,
      }))} />
  );
}

const DAY_TICKS = [{ at: 0, label: '00' }, { at: 0.25, label: '06' }, { at: 0.5, label: '12' }, { at: 0.75, label: '18' }];

function RangeBarExample() {
  return (
    <Card style={{ gap: space.md }}>
      <Text variant="bodyStrong">Sun on the raised bed</Text>
      <RangeBar label="Sun on the bed from 07:10 to 16:40. Shade expected from 18:00." marker={0.56} ticks={DAY_TICKS}
        spans={[{ key: 'sun', start: 0.3, end: 0.69, area: 'butter' }, { key: 'shade', start: 0.75, end: 0.9, area: 'milk', expected: true }]} />
      <ChartLegend items={[{ label: 'Sun', area: 'butter' }, { label: 'Now', mark: 'line' }]} />
    </Card>
  );
}

function TimelineExample() {
  const toast = useToast();
  return (
    <Timeline>
      <TimelineItem time="07:40" title="Watered basil" subtitle="250 ml, by Ada" note="Leaves looking better" area="milk" onPress={() => {}} />
      <TimelineItem time="08:00" title="Repot the fern" subtitle="Not done yet" kind="overdue" area="pea"
        action={<Button label="Done" kind="ok" size="sm" onPress={() => toast({ message: 'Fern repotted', area: 'pea', undo: () => {} })} />} />
      <TimelineNow />
      <TimelineItem time="16:00" title="Feed tomatoes" kind="upcoming" area="marmalade" />
    </Timeline>
  );
}

function PeopleCards() {
  const toast = useToast();
  return (
    <PeopleCard onAdd={() => toast({ message: 'Invite sent' })} people={[
      { key: 'ada', name: 'Ada', line: 'Owner', area: 'pea', onPress: () => toast({ message: 'Ada' }) },
      { key: 'ben', name: 'Ben', line: 'Asked on Monday', waiting: true },
    ]} />
  );
}

function CanLists() {
  return <CanList items={[{ can: true, text: 'Water the plants' }, { can: false, text: 'Move them' }]} />;
}

function Avatars() {
  return (
    <Stack>
      <Row><Avatar name="Ada Okoro" area="pea" /><Avatar name="Ben" area="milk" /><Avatar name="Cleo Marsh" /></Row>
      <AvatarStack named people={[{ name: 'Ada', area: 'pea' }, { name: 'Ben', area: 'milk' }, { name: 'Cleo' }, { name: 'Dev' }, { name: 'Eli' }]} />
    </Stack>
  );
}

function WeekStripExample() {
  const [day, setDay] = useState('7');
  const days = [['Mon', '7', 'Monday 7 December', 2], ['Tue', '8', 'Tuesday 8 December', 0], ['Wed', '9', 'Wednesday 9 December', 1], ['Thu', '10', 'Thursday 10 December', 0],
    ['Fri', '11', 'Friday 11 December', 0], ['Sat', '12', 'Saturday 12 December', 3], ['Sun', '13', 'Sunday 13 December', 0]] as const;
  return (
    <Stack>
      <Pager label="7 to 13 December" onPrevious={() => {}} onNext={() => {}} previousLabel="Earlier week" nextLabel="Later week" />
      <WeekStrip value={day} onChange={setDay} days={days.map(([weekday, n, long, due]) => ({
        key: n, weekday, day: n, today: n === '9', marked: due > 0, label: `${long}${n === '9' ? ', today' : ''}${due ? `, ${due} due` : ''}`,
      }))} />
    </Stack>
  );
}

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DUE: Record<string, number> = { '7 December': 2, '9 December': 1, '18 December': 3 };
/** December 2026 in whole weeks: Monday 30 November to Sunday 3 January. */
const DECEMBER = Array.from({ length: 35 }, (_, i) => {
  const [day, month] = i < 1 ? [30, 'November'] : i < 32 ? [i, 'December'] : [i - 31, 'January'];
  const key = `${day} ${month}`, today = key === '9 December', due = DUE[key];
  return { key, day: String(day), today, marked: !!due, outside: month !== 'December', label: `${WEEKDAYS[i % 7]} ${key}${today ? ', today' : ''}${due ? `, ${due} due` : ''}` };
});

function MonthGridExample() {
  const [day, setDay] = useState('18 December');
  return <MonthGrid title="December 2026" weekdays={WEEKDAYS.map((d) => d[0]!)} days={DECEMBER} value={day} onChange={setDay} onPrevious={() => {}} onNext={() => {}} />;
}

function DayPickerExample() {
  const [on, setOn] = useState(['Monday', 'Thursday']);
  const picker = <DayPicker value={on} onChange={setOn} days={WEEKDAYS.map((d) => [d, d[0]!, d])} />;
  return (
    <Stack>
      {picker}
      <Text variant="secondary" tone="muted">On a sheet with an area</Text>
      <SheetArea value="milk">{picker}</SheetArea>
    </Stack>
  );
}

const PLANTS = ['Basil', 'Fern', 'Rosemary', 'Tomatoes'];

function SearchFieldExample() {
  const [query, setQuery] = useState('');
  const shown = PLANTS.filter((p) => p.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Stack>
      <SearchField label="Search plants" value={query} onChange={setQuery} />
      {shown.length ? <ListGroup>{shown.map((p) => <GroupRow key={p} title={p} area="pea" />)}</ListGroup> : <Text tone="muted">No plants match</Text>}
    </Stack>
  );
}

function NoticeExample() {
  const [shown, setShown] = useState(true);
  return (
    <Stack>
      <Notice tone="danger" title="Could not load photos" message="Check the connection, then try again." action={{ label: 'Try again', onPress: () => {} }} />
      <Notice tone="warn" message="3 photos did not upload." />
      {shown ? <Notice message="Photos are kept on this phone only." onDismiss={() => setShown(false)} />
        : <Button label="Show the note again" kind="quiet" size="sm" onPress={() => setShown(true)} />}
    </Stack>
  );
}

function DisclosureExample() {
  return (
    <ListGroup>
      <ListRow label="Longest gap" value="6 days" detail="From Tue 3 Mar" />
      <Disclosure title="How this is counted" detail="Whole days only">
        <Text variant="secondary" tone="muted">Today is left out until it is over, so a morning is never compared with a whole day.</Text>
      </Disclosure>
    </ListGroup>
  );
}

function ActionSheetExample() {
  const toast = useToast();
  const [more, setMore] = useState(false);
  return (
    <>
      <ListGroup>
        <ListRow label="Basil"><IconButton icon="more" label="More for Basil" onPress={() => setMore(true)} /></ListRow>
      </ListGroup>
      <ActionSheet visible={more} onClose={() => setMore(false)} title="Basil" actions={[
        { label: 'Edit plant', icon: 'edit', onPress: () => {} },
        { label: 'Share plant', icon: 'share', onPress: () => {} },
        { label: 'Remove plant', icon: 'trash', danger: true, onPress: () => toast({ message: 'Basil removed', area: 'pea', undo: () => {} }) },
      ]} />
    </>
  );
}

/** A figure coloured as good or bad, drawn here only to show what not to do. */
function JudgedFigure() {
  const color = useColors();
  return (
    <Card style={{ gap: space.xs }}>
      <Text variant="section" tone="muted">Waterings</Text>
      <Text variant="heading" style={{ color: color.danger }}>2</Text>
      <Text variant="secondary" style={{ color: color.danger }}>Low. Down 60%</Text>
    </Card>
  );
}

function DoDontFigure() {
  return (
    <Wrap gap={space.md}>
      <Verdict good>
        <FigureCard title="Waterings" value="2" unit="this week" comparison="Was 5" direction="down" area="milk" />
        <Text variant="secondary" tone="muted">The figure, and what it was, in muted text. The reader decides what it means.</Text>
      </Verdict>
      <Verdict good={false}>
        <JudgedFigure />
        <Text variant="secondary" tone="muted">Red and the word “Low” judge the person, and say less than the figure before would.</Text>
      </Verdict>
    </Wrap>
  );
}

function DoDontEmpty() {
  return (
    <Wrap gap={space.md}>
      <Verdict good>
        <EmptyState art="trend" area="milk" title="Not enough history yet" line="Charts start after three days." />
      </Verdict>
      <Verdict good={false}>
        <Card style={{ gap: space.sm }}>
          <Text variant="bodyStrong">Waterings a day</Text>
          <BarChart area="milk" bars={WEEK_BARS.map((b) => ({ ...b, amount: 0, partial: false }))} />
        </Card>
        <Text variant="secondary" tone="muted">A chart of nothing reads as a week of failing.</Text>
      </Verdict>
    </Wrap>
  );
}

function DoDontDensity() {
  return (
    <Wrap gap={space.md}>
      <Verdict good>
        <ListGroup>
          <GroupRow title="Basil" subtitle="Due today" area="milk" onPress={() => {}} />
          <GroupRow title="Fern" subtitle="Due Thu" area="milk" onPress={() => {}} />
        </ListGroup>
        <Text variant="secondary" tone="muted">Like rows are one list.</Text>
      </Verdict>
      <Verdict good={false}>
        <Card><Text variant="bodyStrong">Basil</Text><Text variant="secondary" tone="muted">Due today. Tap to see more.</Text></Card>
        <Card><Text variant="bodyStrong">Fern</Text><Text variant="secondary" tone="muted">Due Thu. Tap to see more.</Text></Card>
        <Text variant="secondary" tone="muted">A card each takes twice the room, and the hint says nothing.</Text>
      </Verdict>
    </Wrap>
  );
}

const PLACE: Record<string, string> = { Basil: 'Kitchen window', Fern: 'Hallway', Rosemary: 'By the back door', Tomatoes: 'Greenhouse' };

function PatternList() {
  const toast = useToast();
  const [plants, setPlants] = useState(PLANTS);
  const [query, setQuery] = useState('');
  const shown = plants.filter((p) => p.toLowerCase().includes(query.trim().toLowerCase()));
  const remove = (name: string) => {
    const before = plants;
    setPlants(plants.filter((p) => p !== name));
    toast({ message: `${name} removed`, area: 'pea', undo: () => setPlants(before) });
  };
  return (
    <Stack gap="lg">
      <Header title="Plants" subtitle={`${plants.length} in the garden`} right={<Button label="Add" size="sm" onPress={() => setPlants([...plants, `Plant ${plants.length + 1}`])} />} />
      {plants.length === 0 ? (
        <EmptyState area="pea" title="No plants yet" line="Add one to start watering." action={{ label: 'Add plant', onPress: () => setPlants(PLANTS) }} />
      ) : (
        <>
          <SearchField label="Search plants" value={query} onChange={setQuery} />
          {shown.length ? (
            <ListGroup>{shown.map((p) => <GroupRow key={p} title={p} subtitle={PLACE[p]} area="pea" label={`Open ${p}`} onPress={() => {}} onRemove={() => remove(p)} />)}</ListGroup>
          ) : <Text tone="muted">No plants match</Text>}
        </>
      )}
    </Stack>
  );
}

function PatternForm() {
  const toast = useToast();
  const [ml, setMl] = useState(250);
  const [source, setSource] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const save = () => {
    if (ml <= 0) return setError('Choose an amount');
    setError(null);
    toast({ message: 'Basil watered', detail: `${ml} ml`, area: 'milk', undo: () => {} });
  };
  return (
    <SheetArea.Provider value="milk">
      <Stack gap="lg">
        <SheetHeader title="Watering" subtitle="Last: 250 ml, 08:10" onClose={() => {}} />
        <Stepper value={String(ml)} unit="ml" label="Water" onMinus={() => setMl((m) => Math.max(0, m - 50))} onPlus={() => setMl((m) => m + 50)} />
        <Stack gap="sm">
          <Text variant="section" tone="muted">From</Text>
          <ChipGroup>{['Tap', 'Rainwater', 'Pond'].map((s) => <Chip key={s} label={s} selected={source === s} onPress={() => setSource(source === s ? null : s)} />)}</ChipGroup>
        </Stack>
        <Stack gap="xs">
          <ListRow label="When" value="Now" onPress={() => {}} />
          <TextField title="Note" optional multiline value={note} onChange={setNote} />
        </Stack>
        <Stack gap="sm">
          <FormError message={error} />
          <Button label="Save watering" onPress={save} />
        </Stack>
      </Stack>
    </SheetArea.Provider>
  );
}

function PatternDetails() {
  const [more, setMore] = useState(false);
  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <BackButton label="Plants" onPress={() => {}} />
        <Header title="Basil" subtitle="Kitchen window" right={<IconButton icon="more" label="More for Basil" onPress={() => setMore(true)} />} />
      </Stack>
      <FigureCard title="Watered" value="2h ago" comparison="Usually every 3 days" area="milk" size="lg" />
      <ListGroup>
        <ListRow label="Sown" value="2 Nov" />
        <ListRow label="Longest gap" value="6 days" detail="From Tue 3 Mar" />
        <Disclosure title="How gaps are counted"><Text variant="secondary" tone="muted">From one watering to the next, in whole days. Rain is not counted.</Text></Disclosure>
      </ListGroup>
      <Timeline>
        <TimelineItem time="Today" wideTime title="Watered 250 ml" subtitle="by Ada" area="milk" onPress={() => {}} />
        <TimelineItem time="Mon 7 Dec" wideTime title="Watered 200 ml" subtitle="by Ben" note="Soil was dry" area="milk" onPress={() => {}} />
        <TimelineItem time="Fri 4 Dec" wideTime title="Fed" subtitle="by Ada" area="marmalade" onPress={() => {}} />
      </Timeline>
      <Button label="Water now" onPress={() => {}} />
      <ActionSheet visible={more} onClose={() => setMore(false)} title="Basil"
        actions={[{ label: 'Edit plant', icon: 'edit', onPress: () => {} }, { label: 'Share plant', icon: 'share', onPress: () => {} }, { label: 'Delete plant', icon: 'trash', danger: true, onPress: () => {} }]} />
    </Stack>
  );
}

function PatternDashboard() {
  const [range, setRange] = useState<'week' | 'month'>('week');
  return (
    <Stack gap="lg">
      <Header title="Garden" />
      <Segmented options={[['week', '7 days'], ['month', '30 days']]} value={range} onChange={setRange} />
      <FigureCard title="Waterings" value={range === 'week' ? '3.3' : '2.9'} unit="a day" comparison={range === 'week' ? 'Was 2.7 a day' : 'Was 3.1 a day'}
        direction={range === 'week' ? 'up' : 'down'} area="milk" onPress={() => {}} hint="Opens watering" />
      <Row>
        <FigureCard fill title="Sown" value="12" comparison="Was 9" direction="up" area="pea" />
        <FigureCard fill title="Harvested" value="3 kg" comparison="About the same" direction="same" area="marmalade" />
      </Row>
      <BarChartExample />
      <Card><Meter label="Beds weeded" value={3} goal={5} text="3 of 5" area="pea" /></Card>
      <ListGroup>{WEEK.map((d) => <ListRow key={d.key} label={d.long} value={String(d.amount)} />)}</ListGroup>
    </Stack>
  );
}

/** The live examples the docs' Markdown asks for with `<!-- example: name -->`. */
export const examples: Record<string, ComponentType> = {
  'button-kinds': ButtonKinds,
  'button-loading': ButtonLoading,
  chips: Chips,
  segmented: SegmentedExample,
  'text-variants': TextVariants,
  card: CardExample,
  'card-options': CardOptions,
  blocks: Blocks,
  marks: Marks,
  swatches: Swatches,
  'list-group': ListGroupExample,
  'list-photos': ListPhotos,
  'list-trailing': ListTrailing,
  'more-button': MoreButtonExample,
  'menu-tiles': MenuTiles,
  'photo-tiles': PhotoTiles,
  'empty-state': EmptyStateExample,
  toast: Toast,
  'step-list': StepListExample,
  'icon-line': IconLineExample,
  stepper: StepperExample,
  'text-field': TextFieldExample,
  'switch-row': SwitchRowExample,
  skeleton: SkeletonExample,
  tags: Tags,
  'choice-list': ChoiceListExample,
  tiles: Tiles,
  'tiles-photo': TilesPhoto,
  'area-shape-pickers': AreaShapePickers,
  'sheet-header': SheetHeaderExample,
  'do-dont-colour': DoDontColour,
  icons: Icons,
  'dark-mode': DarkMode,
  'figure-card': FigureCardExample,
  meter: MeterExample,
  'split-bar': SplitBarExample,
  'bar-chart': BarChartExample,
  'line-chart': LineChartExample,
  'day-table': DayTableExample,
  'range-bar': RangeBarExample,
  timeline: TimelineExample,
  avatars: Avatars,
  'people-card': PeopleCards,
  'can-list': CanLists,
  'week-strip': WeekStripExample,
  'month-grid': MonthGridExample,
  'day-picker': DayPickerExample,
  'search-field': SearchFieldExample,
  notice: NoticeExample,
  disclosure: DisclosureExample,
  'action-sheet': ActionSheetExample,
  'do-dont-figure': DoDontFigure,
  'do-dont-empty': DoDontEmpty,
  'do-dont-density': DoDontDensity,
  'pattern-list': PatternList,
  'pattern-form': PatternForm,
  'pattern-details': PatternDetails,
  'pattern-dashboard': PatternDashboard,
  ...examplesA,
  ...examplesB,
  ...examplesC,
  ...examplesD,
};
