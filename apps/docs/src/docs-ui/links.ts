/** The path the site is served under, as `experiments.baseUrl` in app.json. Expo applies it to exports only. */
export const BASE = __DEV__ ? '' : '/charlie';

/** Where the published site lives, for links opened from a phone. */
export const SITE = 'https://jamescatterall.dev/charlie';

/** The raw Markdown of a page, for agents and for reading as text. */
export function rawPath(slug: string): string {
  return `${BASE}/docs/${slug}.md`;
}

/** A doc's path ("components/button") as the slug its route uses ("components-button"). */
export function slugOf(path: string): string {
  return path.replace(/^\/+/, '').replace(/\.md$/, '').replace(/\//g, '-');
}

/**
 * Resolves a Markdown link written between the docs ("theming.md", "../accessibility.md#touch", "components/button.md") to the
 * app route it names, or null when it points outside the docs.
 */
export function routeFor(href: string, fromSlug: string, known?: ReadonlySet<string>): string | null {
  if (/^[a-z]+:/i.test(href) || href.startsWith('//')) return null;
  const [path, hash] = href.split('#');
  // "#props" alone is a heading of the page it is written on.
  if (!path) return hash ? `/${fromSlug}#${hash}` : null;
  if (!path.endsWith('.md')) return null;
  const fromDir = fromSlug.startsWith('components-') ? ['components'] : [];
  const parts = [...fromDir];
  for (const piece of path.split('/')) {
    if (piece === '..') parts.pop();
    else if (piece && piece !== '.') parts.push(piece);
  }
  let slug = slugOf(parts.join('/'));
  // A link written as if from the other folder still finds its page: "principles.md" from a component page, and the reverse.
  if (known && !known.has(slug)) {
    const name = parts[parts.length - 1].replace(/\.md$/, '');
    slug = [name, `components-${name}`].find((s) => known.has(s)) ?? slug;
  }
  return `/${slug}${hash ? `#${hash}` : ''}`;
}
