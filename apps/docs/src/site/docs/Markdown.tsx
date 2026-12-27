import type { Token, Tokens } from 'marked';
import type { ReactNode } from 'react';

import { routeFor } from '../../docs-ui/links';
import { A } from '../A';
import { LineIcon } from '../icons';
import { bySlug, type Look } from '../nav';
import { ShapeSvg } from '../shapes';
import { Code } from './Code';
import { Copy } from './Copy';
import { Example } from './Example';
import { Fold } from './Fold';
import { jumpTo } from './jump';
import { decode, type Heading, type Node, type Verdict } from './parse';
import { Props } from './Props';
import { Roles, Swatches } from './Swatches';

const SLUGS: ReadonlySet<string> = new Set(bySlug.keys());

/** A link to a heading of the page it is on. */
export function Jump({ id, children, ...rest }: { id: string; children: ReactNode; className?: string; 'aria-current'?: 'location' }) {
  return (
    <a {...rest} href={`#${id}`} onClick={(e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      jumpTo(id);
    }}>{children}</a>
  );
}

function DocLink({ href, slug, children }: { href: string; slug: string; children: ReactNode }) {
  const route = routeFor(href, slug, SLUGS);
  if (route?.startsWith(`/${slug}#`)) return <Jump id={route.slice(slug.length + 2)}>{children}</Jump>;
  return <A to={route ?? href}>{children}</A>;
}

/** Long names break after a dot, a slash or a capital's start, not in the middle of a word. */
function CodeWords({ text }: { text: string }) {
  if (text.length < 18) return <code>{text}</code>;
  const parts = text.split(/(?<=[./,|(){}<:-])|(?<=[a-z])(?=[A-Z])/);
  return <code>{parts.map((p, i) => <span key={i}>{i ? <wbr /> : null}{p}</span>)}</code>;
}

export function inline(tokens: Token[] | undefined, slug: string): ReactNode {
  return tokens?.map((token, i) => {
    switch (token.type) {
      case 'strong': return <strong key={i}>{inline((token as Tokens.Strong).tokens, slug)}</strong>;
      case 'em': return <em key={i}>{inline((token as Tokens.Em).tokens, slug)}</em>;
      case 'del': return <del key={i}>{inline((token as Tokens.Del).tokens, slug)}</del>;
      case 'codespan': return <CodeWords key={i} text={(token as Tokens.Codespan).text} />;
      case 'link': return <DocLink key={i} href={(token as Tokens.Link).href} slug={slug}>{inline((token as Tokens.Link).tokens, slug)}</DocLink>;
      case 'br': return <br key={i} />;
      case 'html': return null;
      default: {
        const t = token as Tokens.Text;
        return t.tokens ? inline(t.tokens, slug) : decode(String(t.text ?? ''));
      }
    }
  });
}

function HeadingRow({ heading, look, slug }: { heading: Heading; look: Look; slug: string }) {
  const H = `h${Math.min(heading.depth, 6)}` as 'h2' | 'h3' | 'h4';
  const step = heading.depth === 2 ? heading.text.match(/^(\d+)\. (.+)$/) : null;
  return (
    <div className={`docs-heading docs-${H}`}>
      <H id={heading.id} tabIndex={-1}>
        {step ? <><span className="docs-step"><ShapeSvg shape={look.shape} /><span>{step[1]}</span></span><span className="sr">. </span>{step[2]}</> : inline(heading.tokens, slug)}
      </H>
      <Copy icon="link" label={`Copy link to ${heading.text}`} text={() => `${location.origin}${location.pathname}#${heading.id}`} />
    </div>
  );
}

function List({ token, look, slug }: { token: Tokens.List; look: Look; slug: string }) {
  const items = token.items.map((item, i) => (
    <li key={i}>
      {token.ordered ? null : <ShapeSvg shape={look.shape} className="docs-bullet" />}
      {item.tokens.map((t, j) => (t.type === 'text' ? <span key={j}>{inline((t as Tokens.Text).tokens ?? [t], slug)}</span> : <Block key={j} token={t} look={look} slug={slug} />))}
    </li>
  ));
  return token.ordered ? <ol start={Number(token.start) || 1} style={{ counterReset: `docs ${(Number(token.start) || 1) - 1}` }}>{items}</ol> : <ul>{items}</ul>;
}

/** On a phone each row is stacked. The roles keep it a table for a screen reader once its cells are no longer laid out as one. */
function Table({ token, slug }: { token: Tokens.Table; slug: string }) {
  const named = token.header.length > 2;
  return (
    <table role="table" className="docs-table" data-cols={token.header.length} data-long={token.rows.some((r) => r[0].text.length > 60) || undefined}>
      <thead role="rowgroup"><tr role="row">{token.header.map((c, i) => <th key={i} role="columnheader" scope="col">{inline(c.tokens, slug)}</th>)}</tr></thead>
      <tbody role="rowgroup">
        {token.rows.map((row, i) => (
          <tr key={i} role="row">
            {row.map((c, j) => <td key={j} role="cell">{named && j ? <span className="docs-cell-name" aria-hidden>{inline(token.header[j].tokens, slug)}</span> : null}<span>{inline(c.tokens, slug)}</span></td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Verdicts({ items, look, slug }: { items: Verdict[]; look: Look; slug: string }) {
  return (
    <div className="docs-verdicts" data-count={items.length}>
      {items.map((v, i) => (
        <div key={i} className={v.good ? 'docs-do' : 'docs-dont'}>
          <p className="docs-verdict"><span><LineIcon name={v.good ? 'check' : 'close'} size={16} /></span>{v.good ? 'Do' : "Don't"}</p>
          {v.tokens.map((t, j) => <Block key={j} token={t} look={look} slug={slug} />)}
        </div>
      ))}
    </div>
  );
}

function Block({ token, look, slug }: { token: Token; look: Look; slug: string }): ReactNode {
  switch (token.type) {
    case 'paragraph': return <p>{inline((token as Tokens.Paragraph).tokens, slug)}</p>;
    case 'list': return <List token={token as Tokens.List} look={look} slug={slug} />;
    case 'code': return <Code text={(token as Tokens.Code).text} lang={(token as Tokens.Code).lang} />;
    case 'table': return <Table token={token as Tokens.Table} slug={slug} />;
    case 'blockquote': return <blockquote>{(token as Tokens.Blockquote).tokens.map((t, i) => <Block key={i} token={t} look={look} slug={slug} />)}</blockquote>;
    case 'hr': return <hr />;
    case 'text': return <p>{inline((token as Tokens.Text).tokens ?? [token], slug)}</p>;
    default: return null;
  }
}

/** A page's parts as HTML, with the live examples and props in their own frames. */
export function Markdown({ nodes, look, slug }: { nodes: Node[]; look: Look; slug: string }) {
  return nodes.map((n, i) => {
    switch (n.kind) {
      case 'heading': return <HeadingRow key={i} heading={n.heading} look={look} slug={slug} />;
      case 'example': return <Example key={`${slug}-${n.name}-${i}`} name={n.name} index={n.index} look={look} />;
      case 'verdicts': return <Verdicts key={i} items={n.items} look={look} slug={slug} />;
      case 'props': return <Props key={`${slug}-${i}`} table={n.table} of={n.of} anchor={n.anchor} inline={(t) => inline(t, slug)} />;
      case 'fold': return <Fold key={`${slug}-${i}`} heading={n.heading}><Markdown nodes={n.nodes} look={look} slug={slug} /></Fold>;
      case 'roles': return <Roles key={i} table={n.table} inline={(t) => inline(t, slug)} />;
      case 'swatches': return <Swatches key={i} />;
      case 'token': return <Block key={i} token={n.token} look={look} slug={slug} />;
    }
  });
}
