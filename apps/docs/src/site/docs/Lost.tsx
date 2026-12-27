import { useState } from 'react';

import { A } from '../A';
import { LineIcon } from '../icons';
import { openSearch } from '../search/open';
import { ShapeSvg } from '../shapes';
import { Meta } from './Meta';
import './docs.css';

/** The page for an address that is not one: a tower with a block that has fallen out. Pressing the block puts it back. */
export function Lost() {
  const [back, setBack] = useState(false);
  return (
    <div className="wrap docs-lost">
      <Meta title="Not found - Charlie" />
      <div>
        <h1>{back ? 'Much better.' : 'This block isn’t here.'}</h1>
        <div className="docs-lost-acts">
          <A to="/" className="pill main big">Go home</A>
          <button type="button" className="pill big" onClick={openSearch}><LineIcon name="search" />Search</button>
        </div>
      </div>
      <div className="docs-tower" data-back={back || undefined}>
        <span className="tint-butter"><ShapeSvg shape="arch" /></span>
        <span className="tint-milk"><ShapeSvg shape="drop" /></span>
        <span className="docs-gap" />
        <span className="tint-pea"><ShapeSvg shape="leaf" /></span>
        <span className="tint-lilac"><ShapeSvg shape="moon" /></span>
        <button type="button" className="tint-coral" aria-label={back ? 'Knock the block out again' : 'Put the fallen block back'} onClick={() => setBack(!back)}><ShapeSvg shape="scallop" /></button>
        <span className="sr" role="status">{back ? 'Much better.' : ''}</span>
      </div>
    </div>
  );
}
