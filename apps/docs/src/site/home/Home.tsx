import { Meta } from '../docs/Meta';
import { Good } from './Good';
import { Hero } from './Hero';
import { Kinds } from './Kinds';
import { Doors, Start } from './Start';
import './home.css';

export function Home() {
  return (
    <>
      <Meta path="/" title="Charlie: soft blocks for phone apps" description="Charlie is a design system for Expo apps: soft coloured blocks, one shape for each kind of thing, and a dim dark mode." />
      <Hero />
      <Kinds />
      <Good />
      <Start />
      <Doors />
    </>
  );
}
