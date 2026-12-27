export const JUMP_EVENT = 'charlie:jump';

/** Goes to a heading of the page that is open. The address changes with it, so it can be copied, and the page is not opened again. */
export function jumpTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  history.replaceState(history.state, '', `${location.pathname}${location.search}#${id}`);
  window.dispatchEvent(new CustomEvent(JUMP_EVENT, { detail: id }));
  // Asked for in a call, a smooth scroll ignores the CSS that turns it off, so Reduce Motion is read here.
  target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  target.focus({ preventScroll: true });
}

/** Calls `listener` with the heading named in the address, now and whenever a link of the page goes to one. */
export function onTarget(listener: (id: string) => void): () => void {
  const read = () => { if (location.hash) listener(decodeURIComponent(location.hash.slice(1))); };
  const jumped = (e: Event) => listener((e as CustomEvent<string>).detail);
  read();
  window.addEventListener('hashchange', read);
  window.addEventListener(JUMP_EVENT, jumped);
  return () => {
    window.removeEventListener('hashchange', read);
    window.removeEventListener(JUMP_EVENT, jumped);
  };
}
