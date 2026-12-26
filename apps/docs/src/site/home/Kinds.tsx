import { Block, BlockTitle, Button, GroupRow, Header, ListGroup, Stack, Text, ToastProvider, useToast, type Area, type ShapeName } from '@jcatterall/charlie';
import { useEffect, useRef, useState } from 'react';

import { ShapeSvg } from '../shapes';

type Kind = { name: string; tint: 'milk' | 'pea' | 'marmalade' | 'lilac'; shape: ShapeName; note: string; rows: readonly (readonly [string, string, string])[]; done: string; act: string };
const KINDS: readonly Kind[] = [
  { name: 'Watering', tint: 'milk', shape: 'drop', note: 'Due today', rows: [['Basil', 'Kitchen sill', '09:00'], ['Tomatoes', 'Greenhouse', '18:30'], ['Mint', 'Back step', '19:00'], ['Ferns', 'Bathroom', '20:00']], done: 'Basil watered', act: 'Water basil' },
  { name: 'Pruning', tint: 'pea', shape: 'leaf', note: 'Due this week', rows: [['Apple tree', 'Back border', 'Today'], ['Lavender', 'Front path', 'Friday'], ['Roses', 'South wall', 'Sunday'], ['Box hedge', 'Front gate', 'Sunday']], done: 'Apple tree pruned', act: 'Prune apple tree' },
  { name: 'Sowing', tint: 'marmalade', shape: 'pebble', note: 'Coming up', rows: [['Beetroot', 'Bed 2', 'Today'], ['Peas', 'Bed 4', 'Sunday'], ['Chard', 'Bed 1', '6 March'], ['Leeks', 'Bed 3', '9 March']], done: 'Beetroot sown', act: 'Sow beetroot' },
  { name: 'Resting', tint: 'lilac', shape: 'moon', note: 'Until spring', rows: [['Dahlias', 'Shed', 'Until May'], ['Bed 3', 'Under straw', 'Until March'], ['Geraniums', 'Porch', 'Until April'], ['Begonias', 'Shed', 'Until May']], done: 'Dahlias put to bed', act: 'Rest dahlias' },
];

function Phone({ kind, turn }: { kind: Kind; turn: number }) {
  const toast = useToast();
  const area = kind.tint as Area;
  const shown = useRef(0);
  const say = () => toast({ message: kind.done, area, shape: kind.shape, undo: () => {} });
  // Choosing a kind shows its toast too, so all three places change together.
  useEffect(() => {
    if (turn === shown.current) return;
    shown.current = turn;
    say();
  });
  return (
    <Stack>
      <Header title="Today" />
      <Block area={area} shape={kind.shape}>
        <BlockTitle area={area} shape={kind.shape} title={kind.name} />
        <Text variant="number">{kind.rows.length}</Text>
        <Text tone="muted">{kind.note}</Text>
      </Block>
      <ListGroup>
        {kind.rows.map(([title, place, when]) => <GroupRow key={title} area={area} shape={kind.shape} title={title} subtitle={place} value={when} />)}
      </ListGroup>
      <Button label={kind.act} onPress={say} />
    </Stack>
  );
}

/** Pick a kind of thing and its colour and shape run through the whole screen, and the section round it. */
export function Kinds() {
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState(0);
  const kind = KINDS[at];
  return (
    <section className={`home-kinds tint-${kind.tint}`} aria-labelledby="home-kinds-title">
      <div className="wrap">
        <ShapeSvg key={kind.shape} shape={kind.shape} className="home-kinds-giant" />
        <div className="home-kinds-words">
          <h2 id="home-kinds-title" className="home-loud">One shape for each kind of thing.</h2>
          <div className="home-kinds-picks" role="group" aria-label="Kind of thing">
            {KINDS.map((k, i) => (
              <button key={k.name} type="button" className={`tint-${k.tint}`} aria-pressed={i === at} onClick={() => { setAt(i); setTurn((t) => t + 1); }}>
                <ShapeSvg shape={k.shape} />{k.name}
              </button>
            ))}
          </div>
        </div>
        <div className="home-phone" role="group" aria-label="A gardening app made with charlie">
          <ToastProvider offset={94}><Phone kind={kind} turn={turn} /></ToastProvider>
        </div>
      </div>
    </section>
  );
}
