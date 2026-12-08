import { Card, Text, radius, space, textStyle, useColors } from '@jcatterall/charlie';
import { router } from 'expo-router';
import { marked, type Token, type Tokens } from 'marked';
import { Fragment, useMemo, type ReactNode } from 'react';
import { Linking, Platform, ScrollView, Text as RNText, View } from 'react-native';

import { pages } from '../content.generated';
import { examples } from '../examples';
import { ExampleFrame } from './ExampleFrame';
import { mono } from './fonts';
import { BASE, routeFor, SITE } from './links';

type Ctx = { slug: string };

const SLUGS: ReadonlySet<string> = new Set(pages.map((p) => p.slug));

/**
 * Renders the docs' Markdown with charlie's own components, from marked's token list (no DOM), so the same page works on the
 * web and on a phone. `<!-- example: name -->` draws the live example of that name.
 */
export function Markdown({ source, slug }: { source: string; slug: string }) {
  const tokens = useMemo(() => marked.lexer(source), [source]);
  return <View style={{ gap: space.md }}>{tokens.map((t, i) => <Block key={i} token={t} ctx={{ slug }} />)}</View>;
}

function Block({ token, ctx }: { token: Token; ctx: Ctx }): ReactNode {
  switch (token.type) {
    case 'space':
    case 'def':
      return null;
    case 'heading':
      return <Heading token={token as Tokens.Heading} ctx={ctx} />;
    case 'paragraph':
      return <Text>{inline((token as Tokens.Paragraph).tokens, ctx)}</Text>;
    case 'text':
      return <Text>{'tokens' in token && token.tokens ? inline(token.tokens, ctx) : (token as Tokens.Text).text}</Text>;
    case 'list':
      return <List token={token as Tokens.List} ctx={ctx} />;
    case 'code':
      return <Code text={(token as Tokens.Code).text} lang={(token as Tokens.Code).lang} />;
    case 'table':
      return <Table token={token as Tokens.Table} ctx={ctx} />;
    case 'blockquote':
      return <Quote token={token as Tokens.Blockquote} ctx={ctx} />;
    case 'hr':
      return <Rule />;
    case 'html': {
      const name = (token as Tokens.HTML).text.match(/<!--\s*example:\s*([\w-]+)\s*-->/)?.[1];
      if (!name) return null;
      const Example = examples[name];
      return Example ? <ExampleFrame><Example /></ExampleFrame> : <ExampleFrame missing={name} />;
    }
    default:
      return 'text' in token ? <Text>{String((token as { text: string }).text)}</Text> : null;
  }
}

function Heading({ token, ctx }: { token: Tokens.Heading; ctx: Ctx }) {
  const variant = token.depth === 1 ? 'title' : token.depth === 2 ? 'heading' : 'bodyStrong';
  return (
    <View style={{ marginTop: token.depth === 1 ? 0 : token.depth === 2 ? space.lg : space.sm }}>
      <Text variant={variant} accessibilityRole="header" aria-level={token.depth}>{inline(token.tokens, ctx)}</Text>
    </View>
  );
}

function List({ token, ctx }: { token: Tokens.List; ctx: Ctx }) {
  const start = typeof token.start === 'number' ? token.start : 1;
  return (
    <View style={{ gap: space.xs }}>
      {token.items.map((item, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: space.sm }}>
          <Text tone="muted" style={{ minWidth: token.ordered ? 22 : 12 }}>{token.ordered ? `${start + i}.` : '•'}</Text>
          <View style={{ flex: 1, gap: space.xs }}>
            {item.tokens.map((t, j) => (t.type === 'text' ? <Text key={j}>{'tokens' in t && t.tokens ? inline(t.tokens, ctx) : (t as Tokens.Text).text}</Text> : <Block key={j} token={t} ctx={ctx} />))}
          </View>
        </View>
      ))}
    </View>
  );
}

/** A fenced code block: monospace on the card surface, scrolling sideways rather than wrapping. */
export function Code({ text, lang }: { text: string; lang?: string }) {
  const color = useColors();
  return (
    <View style={{ backgroundColor: color.surface, borderRadius: radius.sm, borderWidth: 1, borderColor: color.line, overflow: 'hidden' }}>
      {lang ? <Text variant="caption" tone="muted" style={{ paddingHorizontal: space.md, paddingTop: space.sm }}>{lang}</Text> : null}
      <ScrollView horizontal contentContainerStyle={{ padding: space.md }}>
        <RNText selectable style={{ fontFamily: mono, fontSize: 14, lineHeight: 21, color: color.ink }}>{text}</RNText>
      </ScrollView>
    </View>
  );
}

function Table({ token, ctx }: { token: Tokens.Table; ctx: Ctx }) {
  const color = useColors();
  const cells = (row: Tokens.TableCell[], header: boolean) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: header ? 0 : 1, borderTopColor: color.line }}>
      {row.map((cell, i) => (
        <View key={i} style={{ flexGrow: 1, flexShrink: 1, flexBasis: 140, padding: space.sm }}>
          <Text variant={header ? 'section' : 'secondary'} tone={header ? 'muted' : 'ink'}>{inline(cell.tokens, ctx)}</Text>
        </View>
      ))}
    </View>
  );
  return (
    <View style={{ backgroundColor: color.surface, borderRadius: radius.sm, overflow: 'hidden' }}>
      {cells(token.header, true)}
      {token.rows.map((row, i) => <Fragment key={i}>{cells(row, false)}</Fragment>)}
    </View>
  );
}

function Quote({ token, ctx }: { token: Tokens.Blockquote; ctx: Ctx }) {
  const color = useColors();
  return (
    <View style={{ borderLeftWidth: 4, borderLeftColor: color.accent, paddingLeft: space.md, gap: space.sm }}>
      {token.tokens.map((t, i) => <Block key={i} token={t} ctx={ctx} />)}
    </View>
  );
}

function Rule() {
  const color = useColors();
  return <View style={{ height: 1, backgroundColor: color.line, marginVertical: space.sm }} />;
}

/** Inline tokens as nested text. */
function inline(tokens: Token[] | undefined, ctx: Ctx): ReactNode {
  if (!tokens) return null;
  return tokens.map((t, i) => <Inline key={i} token={t} ctx={ctx} />);
}

function Inline({ token, ctx }: { token: Token; ctx: Ctx }): ReactNode {
  const color = useColors();
  switch (token.type) {
    case 'strong':
      return <Text weight="700">{inline((token as Tokens.Strong).tokens, ctx)}</Text>;
    case 'em':
      return <RNText style={{ fontStyle: 'italic' }}>{inline((token as Tokens.Em).tokens, ctx)}</RNText>;
    case 'codespan':
      return <RNText style={{ fontFamily: mono, fontSize: 15, color: color.ink, backgroundColor: color.fill }}>{decode((token as Tokens.Codespan).text)}</RNText>;
    case 'link':
      return <DocLink href={(token as Tokens.Link).href} ctx={ctx}>{inline((token as Tokens.Link).tokens, ctx)}</DocLink>;
    case 'br':
      return '\n';
    case 'escape':
    case 'text': {
      const t = token as Tokens.Text;
      return t.tokens ? inline(t.tokens, ctx) : decode(t.text);
    }
    case 'html':
      return null;
    default:
      return 'text' in token ? decode(String((token as { text: string }).text)) : null;
  }
}

/** A link between docs pages opens that page; any other opens in the browser. On the web both are real links. */
function DocLink({ href, ctx, children }: { href: string; ctx: Ctx; children: ReactNode }) {
  const color = useColors();
  const route = routeFor(href, ctx.slug, SLUGS);
  const external = !route;
  const target = route ?? href;
  const web = Platform.OS === 'web' ? ({ href: route ? `${BASE}${route}` : href, hrefAttrs: external ? { target: '_blank', rel: 'noreferrer' } : undefined } as object) : {};
  return (
    <RNText {...web} accessibilityRole="link"
      onPress={(e) => {
        if (route) {
          e.preventDefault?.();
          router.push(route as never);
        } else if (Platform.OS !== 'web') {
          Linking.openURL(target.startsWith('/') ? `${SITE}${target}` : target);
        }
      }}
      style={[textStyle('body'), { color: color.accent, textDecorationLine: 'underline', fontSize: undefined, lineHeight: undefined, fontFamily: undefined }]}>
      {children}
    </RNText>
  );
}

function decode(text: string): string {
  return text.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

/** A short "Do" or "Don't" card, for the pairs in the guides. */
export function Verdict({ good, children }: { good: boolean; children: ReactNode }) {
  const color = useColors();
  return (
    <Card style={{ flex: 1, minWidth: 220, gap: space.sm, borderTopWidth: 4, borderTopColor: good ? color.ok : color.danger }}>
      <Text variant="section" tone={good ? 'ok' : 'danger'}>{good ? 'Do' : "Don't"}</Text>
      {children}
    </Card>
  );
}
