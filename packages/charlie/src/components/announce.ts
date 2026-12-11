import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/**
 * Says `text` through VoiceOver or TalkBack, for an outcome that moves no focus: what a form still needs, a stepper's new figure.
 * It does nothing with no screen reader on. On iPhone it waits for what is being said to finish, because the button just
 * tapped is read again first; Android has no such choice.
 */
export function announce(text: string) {
  if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibilityWithOptions(text, { queue: true });
  else AccessibilityInfo.announceForAccessibility(text);
}

/**
 * For a control whose press changes a figure shown beside it, such as a stepper: call the returned function in the press, and
 * the figure's new spoken `text` is announced once it has changed, so nobody has to swipe back to hear it. A press that
 * changes nothing (already at the least) says nothing, and so does a change that came from anywhere else.
 */
export function useSayChange(text: string): () => void {
  const pressedAt = useRef(0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (Date.now() - pressedAt.current < 1000) announce(text);
    pressedAt.current = 0;
  }, [text]);
  return () => { pressedAt.current = Date.now(); };
}
