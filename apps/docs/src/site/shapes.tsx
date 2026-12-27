import type { ShapeName } from '@jcatterall/charlie';
import type { CSSProperties } from 'react';

import { SHAPE_PATHS } from './shapes.generated';

export { SHAPE_PATHS };
export const SHAPES = Object.keys(SHAPE_PATHS) as ShapeName[];

/** One of charlie's shapes as an inline SVG, in `--shape`, `--mark` or whatever `color` is set to. Always decorative. */
export function ShapeSvg({ shape, size, className, style }: { shape: ShapeName; size?: number | string; className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 48 48" fill="currentColor" aria-hidden focusable="false">
      <path d={SHAPE_PATHS[shape]} />
    </svg>
  );
}
