import { useMemo } from 'react';

import type { Page } from '../../content.generated';
import { rawPath } from '../../docs-ui/links';
import { A } from '../A';
import { lookOf, neighbours } from '../nav';
import { ShapeSvg } from '../shapes';
import { Copy } from './Copy';
import { inline, Markdown } from './Markdown';
import { Meta } from './Meta';
import { EXTRA, parse } from './parse';
import { Side } from './Side';
import { Toc, TocFold } from './Toc';
import './docs.css';

function Turn({ page, way }: { page?: Page; way: 'Previous' | 'Next' }) {
  if (!page) return null;
  const look = lookOf(page.slug);
  return (
    <A to={`/${page.slug}`} rel={way === 'Next' ? 'next' : 'prev'} className={`block tint-${look.tint} docs-turn docs-${way.toLowerCase()}`}>
      <span className="quiet">{way}</span>
      <span className="docs-turn-title">{page.title}</span>
      <ShapeSvg shape={look.shape} className="corner" />
    </A>
  );
}

/** A guide or component page, from its Markdown. */
export function DocPage({ page }: { page: Page }) {
  const { slug } = page;
  const doc = useMemo(() => parse(page.body, page.section === 'Components'), [page.body, page.section]);
  const headings = useMemo(() => doc.headings.filter((h) => (h.depth === 2 || h.depth === 3) && h.text !== 'Props' && h.text !== EXTRA), [doc]);
  const look = lookOf(slug);
  const { previous, next } = neighbours(slug);
  return (
    <div className={`wrap docs-page tint-${look.tint}`}>
      <Meta title={`${page.title} - Charlie`} description={page.description} path={`/${slug}`} />
      <Side slug={slug} />
      <div className="docs-main">
        <header className="block docs-hero" data-compact={page.section === 'Components' || undefined} key={slug}>
          <h1 id={doc.title.id} tabIndex={-1}>{doc.title.text}</h1>
          <p className="docs-intro">{inline(doc.intro, slug)}</p>
          <div className="docs-acts">
            <Copy text={page.body} label="Copy page" words />
            <a href={rawPath(slug)} className="docs-copy">View as Markdown</a>
          </div>
          <ShapeSvg shape={look.shape} className="corner" />
        </header>
        <div className="docs-columns">
          <article className="docs-article">
            {headings.length > 1 ? <TocFold headings={headings} /> : null}
            <Markdown nodes={doc.nodes} look={look} slug={slug} />
          </article>
          {headings.length > 1 ? <Toc headings={headings} shape={look.shape} /> : null}
        </div>
        <nav className="docs-turns" aria-label="More pages"><Turn page={previous} way="Previous" /><Turn page={next} way="Next" /></nav>
      </div>
    </div>
  );
}
