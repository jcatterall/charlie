/** How wide a half card is in a row of `width`, in whole pixels, so that two of them and the `gap` always fit once drawn. */
export function halfWidth(width: number, gap: number, pixelRatio: number): number {
  const pixels = Math.round(width * pixelRatio) - Math.ceil(gap * pixelRatio);
  return Math.floor(pixels / 2) / pixelRatio;
}
