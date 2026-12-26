import { marked, type Token, type Tokens } from 'marked';

import { slugger } from './slug';

export type Heading = { id: string; depth: number; text: string; tokens: Token[] };
export type Verdict = { good: boolean; tokens: Token[] };
export type Node =
  | { kind: 'heading'; heading: Heading }
  | { kind: 'example'; name: string; index: number }
  | { kind: 'verdicts'; items: Verdict[] }
  | { kind: 'props'; table: Tokens.Table; of: string; anchor?: string }
  | { kind: 'fold'; heading: Heading; nodes: Node[] }
  | { kind: 'roles'; table: Tokens.Table }
  | { kind: 'swatches' }
  | { kind: 'token'; token: Token };
export type Doc = { title: Heading; intro: Token[]; nodes: Node[]; headings: Heading[] };

const ENTITIES: Record<string, string> = { '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>', '&amp;': '&' };
export const decode = (text: string) => text.replace(/&(?:quot|#39|lt|gt|amp);/g, (e) => ENTITIES[e]);

/** What a run of inline tokens says, without its formatting. */
export function wordsOf(tokens: Token[] | undefined): string {
  return (tokens ?? []).map((t) => ('tokens' in t && t.tokens ? wordsOf(t.tokens) : 'text' in t ? decode(String(t.text)) : '')).join('');
}

const verdictWord = (t: Token | undefined) => (t?.type === 'strong' ? { Do: true, "Don't": false }[wordsOf((t as Tokens.Strong).tokens)] : undefined);

/** "use it once" as "Use it once", for words that now start a block of their own. */
function startSentence(tokens: Token[]): Token[] {
  const [first, ...rest] = tokens;
  if (first?.type !== 'text') return tokens;
  const text = (first as Tokens.Text).text.trimStart();
  return [{ ...first, tokens: undefined, text: text.charAt(0).toUpperCase() + text.slice(1) } as Token, ...rest];
}

/** The heading of a component's finer points, which start folded on its page. */
export const EXTRA = 'Good to know';

/** Puts each "Good to know" and what follows it, up to the next heading of its level, in a fold. */
function fold(nodes: Node[]): Node[] {
  const out: Node[] = [];
  let box: Extract<Node, { kind: 'fold' }> | undefined;
  for (const node of nodes) {
    if (box && node.kind === 'heading' && node.heading.depth <= box.heading.depth) box = undefined;
    if (box) box.nodes.push(node);
    else if (node.kind === 'heading' && node.heading.text === EXTRA) out.push(box = { kind: 'fold', heading: node.heading, nodes: [] });
    else out.push(node);
  }
  return out;
}

/** A page's Markdown as the parts the page draws: its title, its first paragraph, then everything under them. */
export function parse(source: string, folded = false): Doc {
  const slug = slugger();
  const tokens = marked.lexer(source).filter((t) => t.type !== 'space' && t.type !== 'def');
  const nodes: Node[] = [];
  const headings: Heading[] = [];
  let title: Heading = { id: '', depth: 1, text: '', tokens: [] };
  let intro: Token[] | undefined;
  let of = '';
  let anchor: string | undefined;
  let count = 0;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'heading') {
      const t = token as Tokens.Heading;
      const text = wordsOf(t.tokens);
      const heading = { id: slug(text), depth: t.depth, text, tokens: t.tokens };
      if (t.depth === 1 && !title.text) { title = heading; continue; }
      headings.push(heading);
      nodes.push({ kind: 'heading', heading });
      anchor = heading.id;
      if (text !== 'Props' && text !== EXTRA) of = text;
      continue;
    }
    if (token.type === 'html') {
      const { text } = token as Tokens.HTML;
      if (/<!--\s*swatches\s*-->/.test(text)) nodes.push({ kind: 'swatches' });
      const name = text.match(/<!--\s*example:\s*([\w-]+)\s*-->/)?.[1];
      if (name) nodes.push({ kind: 'example', name, index: count++ });
      continue;
    }
    if (token.type === 'table') {
      const table = token as Tokens.Table;
      const heads = table.header.map((h) => h.text).join();
      if (table.header[0]?.text === 'Prop') nodes.push({ kind: 'props', table, of, anchor });
      else nodes.push(heads === 'Role,Tokens,Job' ? { kind: 'roles', table } : { kind: 'token', token });
      continue;
    }
    if (token.type === 'paragraph') {
      const inline = (token as Tokens.Paragraph).tokens;
      if (!intro && !nodes.length) { intro = inline; continue; }
      const good = verdictWord(inline[0]);
      if (good !== undefined) {
        const items: Verdict[] = [];
        const next = tokens[i + 1];
        if (inline.length === 1 && next?.type === 'list') {
          items.push({ good, tokens: [next] });
          i++;
        } else {
          let from = 0;
          for (let j = 1; j <= inline.length; j++) {
            if (j < inline.length && verdictWord(inline[j]) === undefined) continue;
            items.push({ good: verdictWord(inline[from])!, tokens: [{ type: 'paragraph', raw: '', text: '', tokens: startSentence(inline.slice(from + 1, j)) } as Tokens.Paragraph] });
            from = j;
          }
        }
        const last = nodes[nodes.length - 1];
        if (last?.kind === 'verdicts' && last.items.length === 1 && items.length === 1 && last.items[0].good !== good) last.items.push(...items);
        else nodes.push({ kind: 'verdicts', items });
        continue;
      }
      // A table's own name ("**EditBar**") on the line above it.
      if (inline.length === 1 && inline[0].type === 'strong' && tokens[i + 1]?.type === 'table') of = wordsOf(inline);
    }
    nodes.push({ kind: 'token', token });
  }
  return { title, intro: intro ?? [], nodes: folded ? fold(nodes) : nodes, headings };
}
