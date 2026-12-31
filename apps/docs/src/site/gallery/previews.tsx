import {
  Avatar, AvatarStack, AutoSaveField, BackButton, BarChart, Block, BlockCard, BlockTitle, Button, CanList, Card, ChartLegend, Chevron, Chip, ChipGroup, ChoiceList, Disclosure, Divider,
  EditBar, EmptyState, Fact, FactRow, FigureCard, FormError, GroupRow, Grow, Header, Hint, Icon, IconButton, IconLine, ListGroup, ListRow, Mark, MarkBadge, MenuTile, Meter,
  MiniBars, MoreButton, NoteRow, Notice, Pager, PeopleCard, PhotoGrid, PhotoTile, RangeBar, Row, SearchField, Section, Segmented, SettingRow, SheetArea, SheetHeader, Spinner, SplitBar,
  Stack, StepButton, StepList, Stepper, StepperRow, SwitchRow, Tag, Text, TextField, Tile, Timeline, TimelineItem, TimelineNow, WarningBanner, WeekStrip, space,
  type Area,
} from '@jcatterall/charlie';
import type { ReactNode } from 'react';
import { View } from 'react-native';

/** A drawn stand-in for a photo, as in the docs' own examples. */
const LEAVES = require('../../../assets/leaves.png');
/** Every preview is a still picture: nothing in it is ever pressed. */
const no = () => {};

const centred = { alignItems: 'center', justifyContent: 'center' } as const;
const Middle = ({ children, gap = 'md' }: { children: ReactNode; gap?: 'sm' | 'md' | 'lg' }) => <Row gap={gap} wrap style={{ justifyContent: 'center' }}>{children}</Row>;
/** The lower half of a phone with a sheet standing on it, which charlie draws in a full-screen Modal. */
const Sheet = ({ children }: { children: ReactNode }) => <div className="gallery-phone low"><div className="gallery-sheet">{children}</div></div>;
/** charlie's own bar slides in and speaks as it appears, so these are drawn still and silent. */
const Toast = ({ area, message, detail, undo }: { area: Area; message: string; detail?: string; undo?: boolean }) => (
  <div className="gallery-toast"><MarkBadge area={area} size={40} /><p><b>{message}</b>{detail}</p>{undo ? <span>Undo</span> : null}</div>
);
/** An empty box, for the components that only place other things. */
const Bit = ({ size, wide, h = 52 }: { size?: number; wide?: boolean; h?: number }) => <div className="gallery-bit" style={{ width: wide ? '100%' : size, height: h }} />;

const BARS = ([['Mon', 3], ['Tue', 5], ['Wed', 1], ['Thu', 4], ['Fri', 2], ['Sat', 6], ['Sun', 4]] as const).map(([label, amount]) => ({ key: label, label, amount, detail: `${label}, ${amount}` }));
const RAIN = ([['M', 2], ['T', 4], ['W', 10], ['T', 3], ['F', 1], ['S', 6], ['S', 5]] as const).map(([label, amount]) => ({ label, amount }));
const WEEK = ([['Mon', '7'], ['Tue', '8'], ['Wed', '9'], ['Thu', '10'], ['Fri', '11'], ['Sat', '12'], ['Sun', '13']] as const).map(([weekday, day], i) => ({
  key: day, weekday, day, today: day === '9', marked: i === 0 || i === 2 || i === 5, label: weekday,
}));
const TICKS = [{ at: 0, label: '00' }, { at: 0.25, label: '06' }, { at: 0.5, label: '12' }, { at: 0.75, label: '18' }];

const card = (area: Area, title: string, value: string, detail: string) => <BlockCard size="half" area={area} title={title} value={value} detail={detail} />;

/** One still picture for each component, composed for its tile rather than shrunk from the docs. */
export const previews: Record<string, () => ReactNode> = {
  Button: () => <Stack><Button label="Plant it" icon="plus" onPress={no} /><Middle gap="sm"><Button label="Add photo" kind="secondary" size="sm" onPress={no} /><Button label="Done" kind="ok" size="sm" onPress={no} /><Button label="Delete" kind="destructive" size="sm" onPress={no} /></Middle></Stack>,
  IconButton: () => <Middle><IconButton icon="edit" label="Edit" onPress={no} /><IconButton icon="share" label="Share" onPress={no} /><IconButton icon="close" label="Close" onPress={no} /></Middle>,
  Icon: () => <Middle gap="lg">{(['bell', 'camera', 'sun', 'calendar', 'lock', 'timer'] as const).map((name) => <Icon key={name} name={name} size={30} tint="var(--c-ink)" />)}</Middle>,
  Chevron: () => <Middle gap="lg"><Chevron direction="left" size={40} /><Chevron size={40} /><Chevron direction="down" size={40} /></Middle>,
  BackButton: () => <View style={centred}><BackButton label="Settings" onPress={no} /></View>,
  MenuTile: () => <Stack gap="sm"><MenuTile icon="note" title="Notes" line="3 this week" area="butter" onPress={no} /></Stack>,
  MoreButton: () => <div className="gallery-page"><Stack gap="sm"><ListGroup><GroupRow title="Basil" area="pea" onPress={no} /></ListGroup><MoreButton label="Add plant" onPress={no} /></Stack></div>,
  Pager: () => <Pager label="7 to 13 December" onPrevious={no} onNext={no} />,
  ActionSheet: () => (
    <Sheet>
      <Text variant="heading">Basil</Text>
      <ListGroup>
        {([['edit', 'Edit plant'], ['share', 'Share plant'], ['trash', 'Remove plant']] as const).map(([icon, label]) => (
          <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56, paddingHorizontal: space.lg }}>
            <Icon name={icon} size={20} tint={icon === 'trash' ? 'var(--c-danger)' : 'var(--c-ink)'} />
            <Text variant="bodyStrong" tone={icon === 'trash' ? 'danger' : 'ink'}>{label}</Text>
          </View>
        ))}
      </ListGroup>
      <Button label="Cancel" kind="quiet" onPress={no} />
    </Sheet>
  ),

  WeekStrip: () => <WeekStrip value="10" onChange={no} days={WEEK} />,
  Chip: () => <Middle gap="sm"><Chip label="Shade" selected onPress={no} /><Chip label="Sun" onPress={no} /></Middle>,
  ChipGroup: () => <SheetArea.Provider value="pea"><ChipGroup>{['Basil', 'Mint', 'Thyme', 'Rosemary', 'Sage', 'Dill'].map((l) => <Chip key={l} label={l} selected={l === 'Mint' || l === 'Sage'} onPress={no} />)}</ChipGroup></SheetArea.Provider>,
  Segmented: () => <Segmented options={[['day', 'Day'], ['week', 'Week'], ['month', 'Month']]} value="week" onChange={no} />,
  Tile: () => <Row><Tile title="Wet" area="milk" fill selected onPress={no} /><Tile title="Dry" area="marmalade" fill onPress={no} /></Row>,
  ChoiceList: () => <ChoiceList options={[['a', 'Every day'], ['b', 'Every week']]} value="b" onChange={no} />,
  SwitchRow: () => <SwitchRow label="Reminders" detail="At 08:00" value onChange={no} />,
  SettingRow: () => <Card><SettingRow label="Units"><Segmented options={[['ml', 'ml'], ['oz', 'oz']]} value="ml" onChange={no} /></SettingRow></Card>,
  ChoiceSheet: () => (
    <Sheet>
      <Block area="pea"><Text variant="heading">Move which dates?</Text></Block>
      <Button label="Only Tue 3 Mar" kind="secondary" onPress={no} />
      <Button label="This and later" kind="secondary" onPress={no} />
      <Button label="Cancel" kind="quiet" onPress={no} />
    </Sheet>
  ),

  Stepper: () => <SheetArea.Provider value="milk"><Stepper label="Water" value="250" unit="ml" onMinus={no} onPlus={no} /></SheetArea.Provider>,
  TextField: () => <TextField title="Name" value="Climbing rose" onChange={no} />,
  SearchField: () => <SearchField label="Search plants" value="ros" onChange={no} />,
  AutoSaveField: () => <Stack gap="sm"><AutoSaveField title="Bed" initial="By the back wall" onSave={no} /><IconLine icon="tick" text="Saved" /></Stack>,
  StepButton: () => <Middle><StepButton icon="minus" amount="15m" label="Less" onPress={no} /><StepButton icon="plus" amount="15m" label="More" onPress={no} /></Middle>,
  StepperRow: () => <Stack gap="sm"><StepperRow label="Every" value="3" unit="days" onMinus={no} onPlus={no} /><StepperRow label="Pots" value="2" onMinus={no} onPlus={no} /></Stack>,
  FormError: () => <Stack><FormError message="Enter a name" /><Button label="Save plant" onPress={no} /></Stack>,
  NoteEditorView: () => (
    <div className="gallery-phone">
      <Row><Grow><BackButton label="Notes" onPress={no} /></Grow><Button label="Done" kind="quiet" size="sm" onPress={no} /></Row>
      <Text variant="title">Seeds to buy</Text>
      <ul className="gallery-ticks"><li className="on">Basil, two trays</li><li className="on">Sweet peas</li><li>Slug-proof lettuce</li><li>Labels that last</li><li>Something for shade<i /></li></ul>
    </div>
  ),

  Timeline: () => (
    <Timeline>
      <TimelineItem time="07:40" title="Watered basil" subtitle="250 ml" area="milk" />
      <TimelineItem time="08:00" title="Repot the fern" kind="overdue" subtitle="Was due 08:00" area="pea" />
      <TimelineNow />
      <TimelineItem time="16:00" title="Feed tomatoes" kind="upcoming" area="marmalade" />
      <TimelineItem time="19:30" title="Close the greenhouse" kind="upcoming" area="lilac" />
      <TimelineItem time="21:00" title="Look for slugs" kind="upcoming" area="heather" />
    </Timeline>
  ),
  TimelineItem: () => <Timeline><TimelineItem time="07:40" title="Watered basil" subtitle="250 ml, by Ada" note="Leaves looking better" area="milk" /></Timeline>,
  TimelineNow: () => <Timeline><TimelineItem time="13:10" title="Lunch in the shed" area="butter" /><TimelineNow /></Timeline>,
  ListGroup: () => <ListGroup><GroupRow title="Basil" area="pea" onPress={no} /><GroupRow title="Pond" area="milk" onPress={no} /><GroupRow title="Compost" area="marmalade" onPress={no} /></ListGroup>,
  GroupRow: () => <ListGroup><GroupRow title="Climbing rose" subtitle="Back wall" image={LEAVES} area="pea" onPress={no} /></ListGroup>,
  ListRow: () => <ListGroup><ListRow label="Sown" value="2 Nov" /><ListRow label="Longest gap" value="6 days" /></ListGroup>,
  Disclosure: () => <ListGroup><Disclosure title="How this is counted" detail="Whole days only"><Hint>Today is left out.</Hint></Disclosure></ListGroup>,
  NoteRow: () => <ListGroup><NoteRow title="What to prune in March" date="12 Feb" preview="Climbing rose, back to two buds" onPress={no} /></ListGroup>,
  PhotoTile: () => <PhotoTile source={LEAVES} title="Basil" aspect={16 / 9} area="pea" />,
  PhotoGrid: () => <PhotoGrid><PhotoTile source={LEAVES} title="Basil" area="pea" /><PhotoTile source={null} title="Fern" area="mint" /><PhotoTile source={null} title="Dahlia" area="apricot" /><PhotoTile source={LEAVES} title="Mint" area="pea" /></PhotoGrid>,
  Avatar: () => <View style={centred}><Avatar name="Ada Okoro" area="marmalade" size={84} /></View>,
  AvatarStack: () => <View style={centred}><AvatarStack size={52} people={[{ name: 'Ada', area: 'pea' }, { name: 'Ben', area: 'milk' }, { name: 'Cleo', area: 'apricot' }]} /></View>,
  PeopleCard: () => <PeopleCard onAdd={() => {}} people={[{ key: 'ada', name: 'Ada', line: 'Owner', area: 'pea' }, { key: 'ben', name: 'Ben', line: 'Asked on Monday', waiting: true }]} />,
  CanList: () => <CanList items={[{ can: true, text: 'Water the plants' }, { can: false, text: 'Move them' }]} />,
  StepList: () => <StepList area="butter" steps={['Dig a hole', 'Drop in the bulb', 'Forget where it was']} />,

  Block: () => <Block area="marmalade"><BlockTitle area="marmalade" title="Sun today" /><Text variant="title">6h 20m</Text><Text variant="secondary" tone="muted">Was 4h</Text></Block>,
  Mark: () => <Middle gap="lg"><Mark area="pea" size={58} /><Mark area="apricot" size={58} /></Middle>,
  MarkBadge: () => <Middle><MarkBadge area="milk" size={72} /><MarkBadge area="heather" size={72} /></Middle>,
  BlockTitle: () => <Block area="milk"><BlockTitle area="milk" title="Watering" right={<Button label="Add" size="sm" kind="secondary" onPress={no} />} /></Block>,
  BlockCard: () => <BlockCard size="full" area="pea" title="Sowing" value="12 trays" detail="Usually 9 by now" facts={[{ label: 'Last', value: '08:10' }, { label: 'Next', value: 'Fri' }]} />,
  BlockGrid: () => (
    <div className="gallery-grid">
      {card('milk', 'Watering', '2h ago', '3 today')}
      {card('butter', 'Sun', '6h', 'Until 16:40')}
      <div className="full"><BlockCard size="full" area="mint" title="Rain" value="31 mm" detail="This week" wide={<MiniBars area="mint" bars={RAIN} label="Rain" />} /></div>
      {card('apricot', 'Picked', '3 kg', 'Was 2 kg')}
      <div className="slot" />
    </div>
  ),
  Tag: () => <Middle gap="sm"><Tag label="New" area="marmalade" /><Tag label="Due today" area="pea" /><Tag label="Shared" area="heather" /></Middle>,
  EditBar: () => <div className="gallery-flat"><EditBar add={[{ key: 'a', label: 'Tasks' }, { key: 'b', label: 'Frost' }]} onAdd={no} onDone={no} /></div>,

  BarChart: () => <Card style={{ gap: space.md }}><Row gap="sm"><MarkBadge area="milk" /><Text variant="bodyStrong">Waterings a day</Text></Row><BarChart area="milk" average={3.6} bars={BARS} /></Card>,
  FigureCard: () => <FigureCard title="Waterings" value="24" unit="this week" comparison="Was 19" direction="up" area="milk" />,
  Fact: () => <Card><Fact label="Longest gap" value="6 days" detail="In March" /></Card>,
  FactRow: () => <Card><FactRow><Fact label="Sown" value="12" /><Fact label="Up" value="9" /><Fact label="Eaten by slugs" value="3" /></FactRow></Card>,
  Meter: () => <Card><Meter label="Beds weeded" value={3} goal={5} text="3 of 5" area="pea" /></Card>,
  MiniBars: () => <BlockCard size="full" area="lilac" title="Rain" value="31 mm" detail="This week" wide={<MiniBars area="lilac" bars={RAIN} label="Rain" />} />,
  SplitBar: () => <Card><SplitBar parts={[{ label: 'Indoor', amount: 9, detail: '9', area: 'milk' }, { label: 'Greenhouse', amount: 5, detail: '5', area: 'marmalade' }, { label: 'Outdoor', amount: 4, detail: '4', area: 'pea' }]} /></Card>,
  RangeBar: () => <Card><RangeBar label="Sun from 07:10 to 16:40" marker={0.56} ticks={TICKS} spans={[{ key: 'sun', start: 0.3, end: 0.69, area: 'butter' }, { key: 'shade', start: 0.75, end: 0.92, area: 'milk', expected: true }]} /></Card>,
  ChartLegend: () => <Card><ChartLegend items={[{ label: 'Watered', area: 'milk' }, { label: 'Fed', area: 'marmalade' }, { label: 'Average', mark: 'dash' }, { label: 'Now', mark: 'line' }]} /></Card>,

  useToast: () => <Toast area="milk" message="Basil watered" detail="250 ml" undo />,
  ToastBar: () => <Toast area="pea" message="Fern moved" />,
  Notice: () => <Notice tone="warn" title="Frost tonight" message="Bring the pots in." action={{ label: 'Remind me', onPress: no }} />,
  WarningBanner: () => <div className="gallery-strip"><WarningBanner message="Offline. Changes will sync." /></div>,
  EmptyState: () => <EmptyState art="round" area="apricot" title="No plants yet" line="Start with something hard to kill." action={{ label: 'Add plant', onPress: no }} />,
  Spinner: () => <View style={centred}><Row><Spinner label="Connecting" /><Text tone="muted">Connecting</Text></Row></View>,
  // charlie's own pulses with a loop that never stops, so this one is drawn still.
  Skeleton: () => <div className="gallery-bones"><i /><i /><i /></div>,
  Hint: () => <Hint>Changes are kept on this phone.</Hint>,
  IconLine: () => <Stack gap="xs"><IconLine icon="calendar" text="Seed swap at 14:00" /><IconLine area="pea" text="Pruning due today" /></Stack>,

  Screen: () => (
    <div className="gallery-phone">
      <Header title="Garden" right={<Button label="Add" size="sm" onPress={no} />} />
      <Row align="stretch"><Grow>{card('milk', 'Water', '2h ago', '3 today')}</Grow><Grow>{card('butter', 'Sun', '6h', 'Was 4h')}</Grow></Row>
      <ListGroup><GroupRow title="Basil" area="pea" onPress={no} /><GroupRow title="Fern" area="mint" onPress={no} /><GroupRow title="Rose" area="apricot" onPress={no} /><GroupRow title="Pond" area="milk" onPress={no} /></ListGroup>
    </div>
  ),
  Header: () => <Header title="Plants" subtitle="12 in the garden" right={<Button label="Add" size="sm" onPress={no} />} />,
  SheetHeader: () => <SheetArea.Provider value="marmalade"><SheetHeader title="Feeding" subtitle="Last: Sunday" onClose={no} /></SheetArea.Provider>,
  Section: () => <Section title="Due today" action={<Button label="Add" kind="quiet" size="sm" onPress={no} />}><ListGroup><GroupRow title="Basil" area="milk" onPress={no} /></ListGroup></Section>,
  Text: () => <div className="gallery-aa">Aa<b>Aa</b></div>,
  Stack: () => <Stack gap="sm"><Bit wide h={36} /><Bit wide h={36} /><Bit wide h={36} /></Stack>,
  Row: () => <Row gap="sm" style={{ justifyContent: 'center' }}><Bit size={60} h={60} /><Bit size={60} h={60} /><Bit size={60} h={60} /></Row>,
  Grow: () => <Row gap="sm"><Bit size={32} h={60} /><Grow><div className="gallery-bit grows" style={{ height: 60 }}><Chevron direction="left" size={20} /><Chevron size={20} /></div></Grow><Bit size={32} h={60} /></Row>,
  Card: () => <Card style={{ gap: space.xs }}><Text variant="heading">By the shed</Text><Text variant="secondary" tone="muted">Shade until noon</Text></Card>,
  Divider: () => <div className="gallery-page"><Text>Seeds</Text><Divider label="or" /><Text>Bulbs</Text></div>,
};
