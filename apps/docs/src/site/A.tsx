import { router } from 'expo-router';
import type { AnchorHTMLAttributes } from 'react';

import { BASE } from '../docs-ui/links';

/** A real link. A route of this site ("/theming#fonts") opens without reloading the page; anything else is left to the browser. */
export function A({ to, onClick, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const inside = to.startsWith('/');
  return (
    <a {...rest} href={inside ? `${BASE}${to}` : to} {...(/^https?:/.test(to) ? { target: '_blank', rel: 'noreferrer' } : null)}
      onClick={(e) => {
        onClick?.(e);
        if (!inside || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        router.push(to as never);
      }}>
      {children}
    </a>
  );
}
