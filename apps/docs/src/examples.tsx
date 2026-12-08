import {
  Block, BlockTitle, Button, Card, ChoiceList, Chip, ChipGroup, createTheme, defaultTheme, EmptyState, Fact, FactRow, GroupRow, ICONS, Icon, IconLine,
  ListGroup, ListRow, Mark, MarkBadge, Row, Segmented, SHAPE_NAMES, SheetArea, SheetHeader, Skeleton, Stack, StepList, Stepper, StepperRow, SwitchRow,
  swatches, Tag, Text, TextField, ThemeProvider, Tile, ToastBar, useToast, radius, space, useColors, type IconName, type SwatchName, type TypeVariant,
} from '@jcatterall/charlie';
import { useState, type ComponentProps, type ComponentType, type ReactNode } from 'react';
import { View } from 'react-native';

import { Verdict } from './docs-ui/Markdown';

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

function SchemePanel({ label, children }: { label: string; children: ReactNode }) {
  const color = useColors();
  return (
    <View style={{ flex: 1, minWidth: 260, padding: space.md, gap: space.sm, borderRadius: radius.md, backgroundColor: color.bg, borderWidth: 1, borderColor: color.line }}>
      <Text variant="caption" tone="muted">{label}</Text>
      {children}
    </View>
  );
}

function ButtonKinds() {
  return (
    <Stack>
      <Button label="Save entry" onPress={() => {}} />
      <Wrap>
        <Button label="Secondary" kind="secondary" size="sm" onPress={() => {}} />
        <Button label="Quiet" kind="quiet" size="sm" onPress={() => {}} />
        <Button label="Delete entry" kind="danger" size="sm" onPress={() => {}} />
        <Button label="Delete" kind="destructive" size="sm" onPress={() => {}} />
        <Button label="Done" kind="ok" size="sm" onPress={() => {}} />
        <Button label="Disabled" size="sm" disabled onPress={() => {}} />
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
      <FactRow><Fact label="Entries" value="24" detail="Was 19" /><Fact label="Longest gap" value="2 days" /></FactRow>
    </Card>
  );
}

/** The same card in Soft Blocks and in a theme with other corners and a card shadow, with each of Card's options. */
const shadowed = createTheme({
  name: 'Shadowed',
  areas: { milk: { shape: 'drop', ...swatches.milk } },
  radius: { lg: 18 },
  elevation: { card: { boxShadow: '0 1px 3px rgb(0 0 0 / 0.08), 0 4px 12px rgb(0 0 0 / 0.08)' } },
});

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
    <Wrap gap={space.md}>
      <Block area="milk" width={220} onPress={() => {}} label="Water, 2h ago" hint="Opens watering">
        <BlockTitle area="milk" title="Water" />
        <Text variant="heading">2h ago</Text>
        <Text variant="secondary" tone="muted">3 times today</Text>
      </Block>
      <Block area="lilac" width={220} soft>
        <BlockTitle area="lilac" title="Next rest" />
        <Text variant="heading">Around 20:30</Text>
        <Text variant="secondary" tone="muted">A guess, so the paler block</Text>
      </Block>
      <Block area="pea" width={220} outlined>
        <BlockTitle area="pea" title="Running" />
        <Text variant="heading">14m</Text>
        <Text variant="secondary" tone="muted">Outlined, not only coloured</Text>
      </Block>
    </Wrap>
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

function SwatchGrid({ scheme }: { scheme: 'light' | 'dark' }) {
  return (
    <ThemeProvider theme={everySwatch} scheme={scheme}>
      <SchemePanel label={scheme === 'light' ? 'Light' : 'Dark'}>
        <Wrap>
          {everySwatch.areaNames.map((area) => (
            <Block key={area} area={area as never} width={150}>
              <Row gap="xs"><Mark area={area as never} size={18} /><Text variant="section">{area}</Text></Row>
              <Text variant="caption" tone="muted">{everySwatch.areas[area][scheme].block}</Text>
            </Block>
          ))}
        </Wrap>
      </SchemePanel>
    </ThemeProvider>
  );
}

function Swatches() {
  return <Stack><SwatchGrid scheme="light" /><SwatchGrid scheme="dark" /></Stack>;
}

function ListGroupExample() {
  return (
    <ListGroup>
      <GroupRow title="Watering" subtitle="Every 3 days" area="milk" onPress={() => {}} />
      <GroupRow title="Pruning" subtitle="Swipe left to remove" area="pea" onPress={() => {}} onRemove={() => {}} />
      <ListRow label="Started" value="2 Nov" detail="Mon, 08:00" />
    </ListGroup>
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
      <IconLine icon="calendar" text="Dentist at 14:00" onPress={() => {}} />
      <IconLine area="pea" text="Pruning due today" />
    </Stack>
  );
}

function StepperExample() {
  const [amount, setAmount] = useState(120);
  const [every, setEvery] = useState(3);
  return (
    <Stack>
      <Stepper value={String(amount)} unit="ml" label="water" onMinus={() => setAmount((a) => Math.max(0, a - 10))} onPlus={() => setAmount((a) => a + 10)} />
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
  return <ListGroup><SwitchRow label="Reminders" detail="At 08:00" value={on} onChange={setOn} /></ListGroup>;
}

function SkeletonExample() {
  return <Stack><Skeleton height={104} card /><Skeleton lines={3} /></Stack>;
}

function Tags() {
  return <Wrap><Tag label="New" /><Tag label="Due today" area="pea" /><Tag label="Shared" area="heather" /></Wrap>;
}

function ChoiceListExample() {
  const [value, setValue] = useState<'csv' | 'zip'>('csv');
  return <ChoiceList options={[['csv', 'Spreadsheet'], ['zip', 'Archive']]} value={value} onChange={setValue} />;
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

function SheetHeaderExample() {
  return (
    <Stack>
      <SheetArea.Provider value="marmalade"><SheetHeader title="Marmalade" subtitle="Last: 19:10" onClose={() => {}} /></SheetArea.Provider>
      <SheetHeader title="Log" onClose={() => {}} />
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
      <Button label="Save entry" onPress={() => {}} />
    </BothSchemes>
  );
}

/** The live examples the docs' Markdown asks for with `<!-- example: name -->`. */
export const examples: Record<string, ComponentType> = {
  'button-kinds': ButtonKinds,
  chips: Chips,
  segmented: SegmentedExample,
  'text-variants': TextVariants,
  card: CardExample,
  'card-options': CardOptions,
  blocks: Blocks,
  marks: Marks,
  swatches: Swatches,
  'list-group': ListGroupExample,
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
  'sheet-header': SheetHeaderExample,
  'do-dont-colour': DoDontColour,
  icons: Icons,
  'dark-mode': DarkMode,
};
