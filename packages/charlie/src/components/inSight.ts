import { PixelRatio, TextInput, type HostInstance } from 'react-native';

import { space } from '../theme';

type ScrollPage = HostInstance & { scrollTo: (to: { y: number; animated: boolean }) => void; scrollToEnd: (how: { animated: boolean }) => void };

/** A `secondary` line's height at the usual text size. */
const LABEL_LINE = 20;
/** Kept in sight above a field: its label, however large the phone's text, and a little air. */
const aboveField = () => space.sm + LABEL_LINE * PixelRatio.getFontScale();
/** Kept in sight under a field where there is room: the button that follows it. */
const BELOW_FIELD = space.lg + 72;

/** Where `view` is in the content of the page that scrolls it, or null when it is on another page. `end` is the furthest the page scrolls. */
export function placeOn(scroll: unknown, view: unknown) {
  const page = scroll as ScrollPage | null;
  if (!view || !page?.contains?.(view as HostInstance)) return null;
  const from = page.scrollTop;
  const box = (view as HostInstance).getBoundingClientRect();
  return { page, from, top: from + box.top - page.getBoundingClientRect().top, height: box.height, end: Math.max(0, page.scrollHeight - page.clientHeight) };
}

/** Scrolls a page no further than it must for `view` to be in sight and clear of the `covered` points at its foot. One too tall for that is shown from its top. */
export function showClear(scroll: unknown, view: unknown, covered: number, animated: boolean) {
  const at = placeOn(scroll, view);
  if (!at) return;
  const { page, from, top, height, end } = at;
  const to = Math.max(0, Math.min(end, top - space.lg, Math.max(from, top + height - (page.clientHeight - covered))));
  if (Math.abs(to - from) > 1) page.scrollTo({ y: to, animated });
}

/** The same for the field being typed in, with the furthest the page may scroll before the field's label leaves its top. */
export function fieldOn(scroll: unknown) {
  const at = placeOn(scroll, TextInput.State.currentlyFocusedInput());
  return at && { ...at, highest: Math.max(0, at.top - aboveField()) };
}

/**
 * Scrolls a full page no further than it must for the field being typed in to be in sight with room for a button under it. Where not all
 * of that fits, the button goes first and then the label. A field taller than the page is shown by its last lines.
 */
export function showField(scroll: unknown, animated: boolean) {
  const at = fieldOn(scroll);
  if (!at) return;
  const { page, from, top, height, highest, end } = at;
  const foot = top + height - page.clientHeight;
  const to = Math.min(end, Math.max(foot, Math.min(highest, Math.max(from, foot + BELOW_FIELD))));
  if (Math.abs(to - from) > 1) page.scrollTo({ y: Math.max(0, to), animated });
}

/**
 * For an iPhone sheet as the keyboard comes. One too tall to clear it is left with its main button behind the keyboard, and is scrolled to
 * its end, or as near as leaves the field being typed in and its label in sight. `room` is the most a sheet can be tall.
 */
export function showSheetEnd(scroll: unknown, animated: boolean, keyboard: number, room: number) {
  const at = fieldOn(scroll);
  if (at) {
    const { page, top, height, highest, end } = at;
    const fits = top + height - highest <= page.clientHeight - keyboard;
    // The phone lifts the sheet as far as it goes, so at least this much of it is behind the keyboard.
    const covered = page.clientHeight + keyboard - room;
    if (fits && highest < end + covered) return page.scrollTo({ y: highest, animated });
  }
  (scroll as ScrollPage | null)?.scrollToEnd?.({ animated });
}
