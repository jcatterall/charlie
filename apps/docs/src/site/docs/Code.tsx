import { useEffect, useMemo, useRef } from 'react';

import { Copy } from './Copy';

type Piece = { text: string; kind?: 'comment' | 'string' | 'word' | 'name' | 'number' | 'attr' };

const RULES: Record<'script' | 'bash' | 'json', RegExp> = {
  // Comment, string, tag or type name, JSX attribute or object key, keyword, number.
  script: /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(?<string>'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(?<word>\b(?:import|export|from|const|let|var|function|return|default|declare|module|interface|type|extends|typeof|as|if|else|for|of|in|new|async|await|null|undefined|true|false|void)\b(?!\s*[:=(]))|(?<name>\b[A-Z][\w.]*)|(?<attr>\b[a-z]\w*(?==[{"']|\??:\s))|(?<number>\b\d[\d_.]*\b)/g,
  bash: /(?<comment>(?<=^|\s)#[^\n]*)|(?<string>'[^'\n]*'|"[^"\n]*")|(?<word>(?<=^|\n|&& )(?:npx|npm|node|git|cd|eas)\b)|(?<attr>(?<=\s)--?[\w-]+)/g,
  json: /(?<attr>"(?:\\.|[^"\\\n])*"(?=\s*:))|(?<string>"(?:\\.|[^"\\\n])*")|(?<word>\b(?:true|false|null)\b)|(?<number>-?\b\d[\d.]*\b)/g,
};
const LANGS: Record<string, keyof typeof RULES> = { tsx: 'script', ts: 'script', jsx: 'script', js: 'script', bash: 'bash', sh: 'bash', json: 'json' };

function pieces(text: string, lang?: string): Piece[] {
  const rule = LANGS[lang ?? ''];
  if (!rule) return [{ text }];
  const out: Piece[] = [];
  let at = 0;
  for (const m of text.matchAll(RULES[rule])) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    out.push({ text: m[0], kind: Object.keys(m.groups!).find((k) => m.groups![k] !== undefined) as Piece['kind'] });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

const FILE = /^(?:\/\/|#) ([\w./()[\]-]+\.(?:tsx?|jsx?|mjs|cjs|json|ya?ml|md))\n+/;

/** A block of code, coloured, with a button that copies it. A first line that only names a file becomes the block's title. */
export function Code({ text, lang }: { text: string; lang?: string }) {
  const file = text.match(FILE);
  const shown = file ? text.slice(file[0].length) : text;
  const parts = useMemo(() => pieces(shown, lang), [shown, lang]);
  const pre = useRef<HTMLPreElement>(null);
  // Written straight on the element: it changes with every scroll, and React never sets it.
  useEffect(() => {
    const el = pre.current!;
    const mark = () => {
      el.toggleAttribute('data-before', el.scrollLeft > 2);
      el.toggleAttribute('data-after', el.scrollWidth - el.clientWidth - el.scrollLeft > 2);
    };
    const watch = new ResizeObserver(mark);
    watch.observe(el);
    watch.observe(el.firstElementChild!);
    el.addEventListener('scroll', mark, { passive: true });
    return () => { watch.disconnect(); el.removeEventListener('scroll', mark); };
  }, []);
  return (
    <div className="docs-code" data-wrap={LANGS[lang ?? ''] === 'bash' || !shown.includes('\n') || undefined}>
      {file ? <p className="docs-code-file">{file[1]}</p> : null}
      <pre ref={pre} tabIndex={0} role="group" aria-label={file ? `Code for ${file[1]}` : 'Code'}>
        <code>{parts.map((p, i) => (p.kind ? <span key={i} className={`t-${p.kind}`}>{p.text}</span> : p.text))}</code>
      </pre>
      <Copy text={text} label="Copy code" className="docs-code-copy" />
    </div>
  );
}
