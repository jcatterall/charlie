import {
  Block, BlockTitle, Button, Chip, ChipGroup, EmptyState, GroupRow, Header, Grow, IconButton, ListGroup, MarkBadge, MoreButton, Row, Section, SheetArea, Stack, Stepper, Text, ThemeProvider, useColors, useTheme,
  type Area, type Scheme, type Theme,
} from '@jcatterall/charlie';
import { useState, type CSSProperties } from 'react';

import { nameOf, type MadeArea } from './state';

export type ScreenName = 'home' | 'form' | 'empty';

/** The areas here are named by the visitor, so TypeScript cannot know them: the one place a name is taken on trust. */
const named = (key: string) => key as Area;

const FIGURES = [3, 1, 5, 2, 4, 6];
const TIMES = ['08:10', '12:30', '17:45'];
const GAP = 12;
/** One row of blocks has the room to be taller. */
const blockHeight = (count: number) => (count < 3 ? 164 : 124);

type Props = { areas: MadeArea[]; keys: string[]; at: number; screen: ScreenName; saved: number | null; onOpen: (at: number) => void; onScreen: (screen: ScreenName) => void; onSave: () => void; onUndo: () => void };

/** Charlie's toast, drawn still: the real one speaks up and leaves, and two phones would both do it. */
function Saved({ name, area, onUndo }: { name: string; area: Area; onUndo: () => void }) {
  const { radius } = useTheme();
  const color = useColors();
  return (
    <div className="make-toast" style={{ background: color.bar, color: color.onBar, borderRadius: radius.lg }}>
      <MarkBadge area={area} size={44} />
      <Grow><Text variant="secondary" weight="700" tone="onBar">{`${name} added`}</Text></Grow>
      <button type="button" onClick={onUndo}>Undo</button>
    </div>
  );
}

function Home({ areas, keys, at, saved, onOpen, onScreen, onUndo }: Props) {
  const count = (i: number) => FIGURES[(areas[i].id - 1) % FIGURES.length] + (saved === areas[i].id ? 1 : 0);
  const logged = areas.findIndex((a) => a.id === saved);
  const recent = areas.map((_, i) => i).slice(0, 3);
  return (
    <>
      <div className="make-home">
        <Stack>
          <Header title="Today" right={<Button size="sm" label="Add" icon="plus" onPress={() => onOpen(at)} />} />
          <div className="make-blocks" style={{ gap: GAP, gridAutoRows: blockHeight(areas.length) }}>
            {areas.map((a, i) => (
              <Block key={a.id} fill area={named(keys[i])} label={`${nameOf(a)}, ${count(i)} this week`} onPress={() => onOpen(i)}>
                <BlockTitle area={named(keys[i])} title={nameOf(a)} />
                <Text variant="number">{count(i)}</Text>
                <Text variant="secondary" tone="muted">this week</Text>
              </Block>
            ))}
          </div>
          <Section title="Earlier">
            <ListGroup>
              {recent.map((i) => <GroupRow key={areas[i].id} area={named(keys[i])} title={nameOf(areas[i])} subtitle="Yesterday" value={TIMES[i]} onPress={() => onOpen(i)} />)}
            </ListGroup>
          </Section>
          <MoreButton label="View more" icon="more" onPress={() => onScreen('empty')} />
        </Stack>
      </div>
      {logged >= 0 ? <Saved name={nameOf(areas[logged])} area={named(keys[logged])} onUndo={onUndo} /> : null}
    </>
  );
}

const WHEN = ['Now', 'Earlier', 'Yesterday'];

/** The form is a sheet over the home screen, which is where the sheet's own corners show. */
function Form(props: Props) {
  const { areas, keys, at, onScreen, onSave } = props;
  const { radius } = useTheme();
  const color = useColors();
  const [when, setWhen] = useState('Now');
  const [times, setTimes] = useState(1);
  return (
    <>
      <div inert><Home {...props} saved={null} /></div>
      <div className="make-scrim" style={{ background: color.scrim }} onClick={() => onScreen('home')} />
      <div className="make-sheet" style={{ background: color.bg, borderRadius: `${radius.sheet}px ${radius.sheet}px 0 0` }}>
        <SheetArea.Provider value={named(keys[at])}>
          <Stack gap="lg">
            <Block area={named(keys[at])}>
              <Row>
                <Grow><Text variant="heading" accessibilityRole="header">{nameOf(areas[at])}</Text></Grow>
                <IconButton icon="close" label="Close" onPress={() => onScreen('home')} />
              </Row>
            </Block>
            <Stepper label="How many" value={String(times)} onMinus={() => setTimes(Math.max(1, times - 1))} onPlus={() => setTimes(times + 1)} />
            <Section title="When">
              <ChipGroup>{WHEN.map((w) => <Chip key={w} label={w} selected={when === w} onPress={() => setWhen(w)} />)}</ChipGroup>
            </Section>
            <Button label="Save" onPress={onSave} />
          </Stack>
        </SheetArea.Provider>
      </div>
    </>
  );
}

function Empty({ areas, keys, at, onOpen }: Props) {
  return (
    <Stack>
      <Header title={nameOf(areas[at])} />
      <EmptyState area={named(keys[at])} title="Nothing here yet" action={{ label: 'Add the first', onPress: () => onOpen(at) }} />
    </Stack>
  );
}

const SCREENS = { home: Home, form: Form, empty: Empty };

/** A phone running a small app in the made theme, held in one scheme. Its colours are real ones, not the page's variables. */
export function Phone({ theme, scheme, ...props }: Props & { theme: Theme; scheme: Scheme }) {
  const Shown = SCREENS[props.screen];
  const row = Math.floor(props.at / 2);
  return (
    <div className="make-phone" data-scheme-shown={scheme} role="group" aria-label={`Your theme on a phone, ${scheme}`}
      style={{ '--edge': theme.neutrals.light.ink, '--rim': theme.neutrals.dark.line, '--page-colour': theme.neutrals[scheme].bg, '--to-block': `${row ? -(52 + row * (blockHeight(props.areas.length) + GAP)) : 0}px` } as CSSProperties}>
      <div className="make-screen">
        <ThemeProvider theme={theme} scheme={scheme}><Shown {...props} /></ThemeProvider>
      </div>
    </div>
  );
}
