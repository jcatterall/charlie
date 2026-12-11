import {
  Button, Chevron, ChoiceList, Chip, ChipGroup, FormError, GroupRow, IconButton, ListGroup, Row, Segmented, SheetArea, Stack, StepButton, Stepper, StepperRow,
  Text, TextField, space, useChosen, useColors, useFieldRef, type RichText,
} from '@jcatterall/charlie';
import { useState, type ComponentType, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

/** A plain wrapping row of examples. */
function Wrap({ children, gap = space.sm }: { children: ReactNode; gap?: number }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap, alignItems: 'center' }}>{children}</View>;
}

const rosa: RichText = [{ text: 'Rosa', italic: true }, { text: " 'Compassion'" }];
const basil: RichText = [{ text: 'Ocimum basilicum', italic: true }, { text: " 'Genovese'" }];

function TextItalic() {
  return (
    <Stack>
      <Text variant="heading">{rosa}</Text>
      <Text tone="muted">{basil}</Text>
      <ListGroup>
        <GroupRow title="Climbing rose" subtitle={rosa} area="pea" onPress={() => {}} />
        <GroupRow title="Basil" subtitle={basil} area="pea" onPress={() => {}} />
      </ListGroup>
    </Stack>
  );
}

function ButtonIcons() {
  return (
    <Stack>
      <Button label="Start timer" icon="play" onPress={() => {}} />
      <Wrap>
        <Button label="Add" icon="plus" kind="secondary" size="sm" onPress={() => {}} />
        <Button label="Share" icon="share" kind="quiet" size="sm" onPress={() => {}} />
        <Button label="Delete" icon="trash" kind="danger" size="sm" onPress={() => {}} />
      </Wrap>
    </Stack>
  );
}

function IconButtons() {
  return (
    <Wrap gap={space.md}>
      <IconButton icon="close" label="Close" onPress={() => {}} />
      <IconButton icon="edit" label="Edit plant" onPress={() => {}} />
      <IconButton icon="share" label="Share list" onPress={() => {}} />
      <IconButton icon={<Chevron direction="left" />} label="Previous week" onPress={() => {}} />
    </Wrap>
  );
}

function ChipsSpokenName() {
  const [pot, setPot] = useState('Large');
  const [bag, setBag] = useState('Small');
  return (
    <Stack>
      <Text variant="caption" tone="muted">Pot</Text>
      <ChipGroup>{['Small', 'Large'].map((l) => <Chip key={l} label={l} accessibilityLabel={`Pot, ${l.toLowerCase()}`} selected={pot === l} onPress={() => setPot(l)} />)}</ChipGroup>
      <Text variant="caption" tone="muted">Bag of compost</Text>
      <ChipGroup>{['Small', 'Large'].map((l) => <Chip key={l} label={l} accessibilityLabel={`Bag, ${l.toLowerCase()}`} selected={bag === l} onPress={() => setBag(l)} />)}</ChipGroup>
    </Stack>
  );
}

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** A weekday picker of the app's own, drawn in the one chosen look. */
function DayPicker() {
  const [on, setOn] = useState<number[]>([0, 3]);
  const chosen = useChosen();
  const color = useColors();
  const flip = (i: number) => setOn((days) => (days.includes(i) ? days.filter((d) => d !== i) : [...days, i]));
  return (
    <Wrap gap={space.xs}>
      {DAYS.map((d, i) => {
        const picked = on.includes(i);
        return (
          <Pressable key={i} onPress={() => flip(i)} accessibilityRole="button" accessibilityLabel={DAY_NAMES[i]} accessibilityState={{ selected: picked }} hitSlop={4}
            style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5,
              borderColor: picked ? chosen.line : color.outline, backgroundColor: picked ? chosen.fill : color.surface }}>
            <Text variant="section" weight={picked && chosen.onArea ? '700' : undefined} style={{ color: picked ? chosen.text : color.ink }}>{d}</Text>
          </Pressable>
        );
      })}
    </Wrap>
  );
}

function UseChosen() {
  return (
    <Stack>
      <DayPicker />
      <SheetArea.Provider value="heather">
        <Text variant="caption" tone="muted">On a sheet with an area</Text>
        <DayPicker />
      </SheetArea.Provider>
    </Stack>
  );
}

function SegmentedArea() {
  const [value, setValue] = useState<'day' | 'week' | 'month'>('week');
  return (
    <SheetArea.Provider value="lilac">
      <Segmented options={[['day', 'Day'], ['week', 'Week'], ['month', 'Month']]} value={value} onChange={setValue} />
    </SheetArea.Provider>
  );
}

function ChoiceListTick() {
  const [format, setFormat] = useState<'csv' | 'zip'>('zip');
  const [who, setWho] = useState<'sam' | 'alex'>('sam');
  return (
    <Stack>
      <ChoiceList options={[['csv', 'Spreadsheet'], ['zip', 'Archive', 'Photos included']]} value={format} onChange={setFormat} />
      <ChoiceList mark="tick" options={[['sam', 'Sam', 'Done 08:53'], ['alex', 'Alex', 'Not yet']]} value={who} onChange={setWho} />
    </Stack>
  );
}

function TextFieldUnit() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  return (
    <Stack>
      <TextField title="Weight" unit="kg" keyboardType="decimal-pad" value={weight} onChange={setWeight} />
      <TextField title="Height" unit="cm" optional label="Height in centimetres" keyboardType="decimal-pad" value={height} onChange={setHeight} />
    </Stack>
  );
}

function TextFieldNext() {
  const [st, setSt] = useState('');
  const [lb, setLb] = useState('');
  const pounds = useFieldRef();
  return (
    <Row align="flex-start">
      <View style={{ flex: 1 }}><TextField title="Stones" unit="st" keyboardType="number-pad" value={st} onChange={setSt} next={pounds} /></View>
      <View style={{ flex: 1 }}><TextField ref={pounds} title="Pounds" unit="lb" keyboardType="number-pad" value={lb} onChange={setLb} /></View>
    </Row>
  );
}

function FormErrorExample() {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const save = () => setError(name.trim() ? null : 'Enter a name');
  return (
    <Stack>
      <TextField title="Name" kind="otherName" value={name} onChange={(v) => { setName(v); if (v.trim()) setError(null); }} />
      <FormError message={error} />
      <Button label="Save plant" onPress={save} />
    </Stack>
  );
}

function StepperNames() {
  const [ml, setMl] = useState(250);
  const [left, setLeft] = useState(10);
  return (
    <SheetArea.Provider value="milk">
      <Stack>
        <Stepper label="Water" value={String(ml)} unit="ml" less="50 ml less" more="50 ml more"
          onMinus={() => setMl((v) => Math.max(0, v - 50))} onPlus={() => setMl((v) => v + 50)} />
        <StepperRow label="Left" value={String(left)} unit="min" less="1 minute less, left" more="1 minute more, left"
          onMinus={() => setLeft((v) => Math.max(0, v - 1))} onPlus={() => setLeft((v) => v + 1)} />
      </Stack>
    </SheetArea.Provider>
  );
}

function StepButtons() {
  const [mins, setMins] = useState(30);
  const shift = (by: number) => setMins((m) => Math.max(0, m + by));
  return (
    <Stack gap="sm">
      <Text variant="bodyStrong">Started {mins} min ago</Text>
      <Row gap="sm">
        <StepButton icon="minus" amount="1m" label="1 minute less" onPress={() => shift(-1)} />
        <StepButton icon="plus" amount="1m" label="1 minute more" onPress={() => shift(1)} />
        <StepButton icon="minus" amount="15m" label="15 minutes less" onPress={() => shift(-15)} />
        <StepButton icon="plus" amount="15m" label="15 minutes more" onPress={() => shift(15)} />
      </Row>
    </Stack>
  );
}

export const examplesA: Record<string, ComponentType> = {
  'text-italic': TextItalic,
  'button-icons': ButtonIcons,
  'icon-buttons': IconButtons,
  'chips-spoken-name': ChipsSpokenName,
  'use-chosen': UseChosen,
  'segmented-area': SegmentedArea,
  'choice-list-tick': ChoiceListTick,
  'text-field-unit': TextFieldUnit,
  'text-field-next': TextFieldNext,
  'form-error': FormErrorExample,
  'stepper-names': StepperNames,
  'step-buttons': StepButtons,
};
