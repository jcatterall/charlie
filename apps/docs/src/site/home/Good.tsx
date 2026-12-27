import { BarChart, Block, BlockTitle, Button, Card, GroupRow, Header, ListGroup, Stack, Text, ToastProvider, useToast, type Area, type ShapeName } from '@jcatterall/charlie';
import { useEffect, useRef, useState } from 'react';

import { LineIcon } from '../icons';
import { centreOf, setChoice } from '../scheme';
import { ShapeSvg } from '../shapes';

const POTS: readonly { name: string; place: string; area: Area; tint: string; shape: ShapeName }[] = [
  { name: 'Basil', place: 'Kitchen sill', area: 'pea', tint: 'pea', shape: 'leaf' },
  { name: 'Tomatoes', place: 'Greenhouse', area: 'apricot', tint: 'apricot', shape: 'pebble' },
  { name: 'Daisies', place: 'Front step', area: 'butter', tint: 'butter', shape: 'scallop' },
];

/** A small screen whose sheet dims what is behind it. The sheet is the site's own, as charlie's covers the whole window. */
function Dimmed() {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const was = useRef(false);
  const pot = POTS[at];
  useEffect(() => {
    if (open) box.current!.querySelector<HTMLElement>('.home-sheet [aria-pressed="true"]')!.focus({ preventScroll: true });
    else if (was.current) box.current!.querySelector<HTMLElement>('.home-dim-page [role="button"], .home-dim-page button')?.focus({ preventScroll: true });
    was.current = open;
  }, [open]);
  return (
    <div className="home-dim" ref={box} role="group" aria-label="A small screen with a sheet">
      <div className="home-dim-page" inert={open}>
        <Stack>
          <Header title="Tonight" />
          <Block area={pot.area} shape={pot.shape}>
            <BlockTitle area={pot.area} shape={pot.shape} title={pot.name} />
            <Text variant="number">18:30</Text>
            <Text tone="muted">{pot.place}</Text>
          </Block>
          <ListGroup>
            <GroupRow area="milk" shape="drop" title="Water" value="1 can" />
            <GroupRow area="lilac" shape="moon" title="Cover" value="21:00" />
          </ListGroup>
          <Button label="Change plant" onPress={() => setOpen(true)} />
        </Stack>
      </div>
      {open ? (
        <>
          <div className="home-scrim" onClick={() => setOpen(false)} />
          <div className="home-sheet" role="dialog" aria-label="Change plant" onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
            {POTS.map((p, i) => (
              <button key={p.name} type="button" className={`tint-${p.tint}`} aria-pressed={i === at} onClick={() => { setAt(i); setOpen(false); }}>
                <ShapeSvg shape={p.shape} />{p.name}
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

function Lights() {
  const lamp = useRef<HTMLSpanElement>(null);
  const flip = () => setChoice(document.documentElement.dataset.scheme === 'dark' ? 'light' : 'dark', centreOf(lamp.current!));
  return (
    <div className="block home-lights tint-lilac">
      <span className="home-lamp-shape" ref={lamp}><ShapeSvg shape="scallop" className="home-day" /><ShapeSvg shape="moon" className="home-night" /></span>
      <h3 className="home-loud">Dim, never black.</h3>
      <Dimmed />
      <button type="button" className="pill main big" onClick={flip}><span className="home-day">Lights down</span><span className="home-night">Lights up</span></button>
    </div>
  );
}

function Target() {
  const [on, setOn] = useState(false);
  return (
    <div className="block home-target tint-marmalade">
      <button type="button" className="home-ring" aria-pressed={on} aria-label="Pick basil" onClick={() => setOn(!on)}>
        <span>{on ? <LineIcon name="check" /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" aria-hidden><path d="M12 5v14M5 12h14" /></svg>}</span>
      </button>
      <h3 className="home-title">Looks 40.<br />Presses like 48.</h3>
    </div>
  );
}

const PLANTS: readonly { name: string; area: Area; shape: ShapeName }[] = [
  { name: 'Basil', area: 'pea', shape: 'leaf' },
  { name: 'Tomatoes', area: 'apricot', shape: 'pebble' },
  { name: 'Daisies', area: 'butter', shape: 'scallop' },
];

function Plants() {
  const toast = useToast();
  const [gone, setGone] = useState<string[]>([]);
  const back = (name: string) => setGone((g) => g.filter((n) => n !== name));
  const left = PLANTS.filter((p) => !gone.includes(p.name));
  if (!left.length) return <Button kind="secondary" label="Plant them again" onPress={() => setGone([])} />;
  return (
    <ListGroup>
      {left.map((p) => (
        <GroupRow key={p.name} title={p.name} area={p.area} shape={p.shape}
          onRemove={() => { setGone((g) => [...g, p.name]); toast({ message: `${p.name} removed`, area: p.area, shape: p.shape, undo: () => back(p.name) }); }} />
      ))}
    </ListGroup>
  );
}

const RAIN = [['Mon', 3], ['Tue', 8], ['Wed', 5], ['Thu', 0], ['Fri', 12], ['Sat', 9], ['Sun', 4]] as const;

/** Pairs from the wording guide: what a screen never says, and what it says instead. */
const WORDS = [
  ['Your watering has been successfully logged', 'Basil watered'],
  ['An unexpected error occurred (E_503)', 'Could not save'],
  ['Uh-oh, it’s lonely in here', 'No plants yet'],
  ['Overdue!', 'Was due 08:00'],
] as const;

function Words() {
  const [i, setI] = useState(0);
  const [never, says] = WORDS[i];
  return (
    <div className="block home-words tint-butter">
      <h3 className="sr">Plain words</h3>
      <p aria-live="polite">
        <del key={never}>{never}</del>
        <ins key={says} className="home-loud">{says}</ins>
      </p>
      <button type="button" className="pill main big" onClick={() => setI((i + 1) % WORDS.length)}><LineIcon name="shuffle" />Fix another</button>
      <ShapeSvg shape="capsule" className="corner" />
    </div>
  );
}

/** What comes with charlie, each one working. */
export function Good() {
  return (
    <section className="wrap home-good" aria-labelledby="home-good-title">
      <h2 id="home-good-title" className="home-loud">Soft on people.</h2>
      <div className="home-bento">
        <Lights />
        <div className="block home-undo tint-rhubarb">
          <h3 className="home-title">Undo beats “Are you sure?”</h3>
          <div className="home-undo-list"><ToastProvider offset={0}><Plants /></ToastProvider></div>
        </div>
        <Target />
        <Words />
        <div className="block home-chart tint-mint">
          <h3 className="home-title">Charts you can poke.</h3>
          <Card>
            <Stack><BarChart area="mint" height={150} hint="Rain this week" format={(n) => `${Math.round(n)} mm`} bars={RAIN.map(([day, mm]) => ({ key: day, label: day, detail: `${day}, ${mm ? `${mm} mm` : 'no rain'}`, amount: mm }))} /></Stack>
          </Card>
        </div>
      </div>
    </section>
  );
}
