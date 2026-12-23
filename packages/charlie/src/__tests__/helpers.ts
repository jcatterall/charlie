import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import type { TestInstance } from 'test-renderer';

import { pressFade, touch } from '../theme';

/** A host element's style, flattened, with a Pressable's style function called as if not pressed. */
export function styleOf(node: { props: { style?: unknown } }) {
  const s = node.props.style;
  return StyleSheet.flatten(typeof s === 'function' ? s({ pressed: false }) : s) ?? {};
}

/** The height a finger can hit: the control's least height plus its extra tap margin above and below. */
export function tapHeight(node: TestInstance | { props: Record<string, unknown> }) {
  const style = styleOf(node as never) as { minHeight?: number; height?: number };
  const slop = node.props.hitSlop;
  const sides = slop as { top?: number; bottom?: number } | null | undefined;
  const extra = typeof slop === 'number' ? slop * 2 : (sides?.top ?? 0) + (sides?.bottom ?? 0);
  return (style.minHeight ?? style.height ?? 0) + extra;
}

export const TOUCH = touch;

/** An animated element's style as it stands at this moment of its movement. Reanimated's own helper trips over an undefined value. */
export function styleNow(node: { props: Record<string, unknown> }): Record<string, unknown> {
  return { ...styleOf(node), ...(node.props.jestAnimatedStyle as { value?: object } | undefined)?.value };
}

/** With real timers and Reduce Motion on: a finger lands on a control, and it fades and does nothing else. */
export async function expectOnlyFades(node: TestInstance, fade: keyof typeof pressFade) {
  await fireEvent(node, 'pressIn');
  await waitFor(() => expect(styleNow(node)).toMatchObject({ opacity: pressFade[fade], transform: [{ scale: 1 }] }));
}

/** With real timers: the app is too busy for anything else for `ms`, and what fell due meanwhile then runs before a tap that waited. */
export const freeze = (ms: number) => act(async () => {
  const from = performance.now();
  while (performance.now() - from < ms);
  await new Promise((done) => setTimeout(done, 5));
});
