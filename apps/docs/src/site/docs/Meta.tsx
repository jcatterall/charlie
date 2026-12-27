import { SITE } from '../../docs-ui/links';

/**
 * A page's title, description and address. React moves these into the head itself, in the static HTML too, where expo-router's
 * `Head` only adds them once scripts have run.
 */
export function Meta({ title, description, path }: { title: string; description?: string; path?: string }) {
  return (
    <>
      <title>{title}</title>
      <meta property="og:title" content={title} />
      {description ? <><meta name="description" content={description} /><meta property="og:description" content={description} /></> : null}
      {path === undefined ? <meta name="robots" content="noindex" /> : <link rel="canonical" href={`${SITE}${path}`} />}
    </>
  );
}
