import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Keyboard, Modal, Pressable, View } from 'react-native';
import Animated, { Easing, SlideInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { duration, rowHeight, space, useColors, type Area, useTheme } from '../theme';
import { Block } from './Block';
import { useSpokenTitle } from './layout';
import { ListGroup } from './lists';
import { Button, Icon, Text, type IconName } from './primitives';

export type Choice = { label: string; onPress: () => void; danger?: boolean };

/**
 * A short question with a full-width button for each answer and Cancel last, in a panel that slides up from the bottom, drawn
 * the same on both phones instead of the system dialog. For a choice of scope ("Change which dates?") or an action Undo cannot
 * put right, such as a permanent delete. Everyday actions never ask: they save, then offer Undo on a toast.
 *
 * It closes any open keyboard as it opens, and moves a screen reader to its question. The dimmed page above it closes it on a
 * tap but is no stop for a screen reader: Cancel, VoiceOver's two-finger scrub and Android's back close it there.
 */
export function ChoiceSheet({ title, message, area, choices, cancelLabel = 'Cancel', visible, onClose, onCancel }: {
  title: string;
  /** What the choice does, in a sentence or two under the title. */
  message?: string;
  /** Puts the title and message on that area's block. */
  area?: Area;
  choices: Choice[]; cancelLabel?: string; visible: boolean;
  /** Hides the sheet. Called first whichever way it closes, before a choice acts. */
  onClose: () => void;
  /** Called after onClose when the sheet is left without a choice: Cancel, a tap above the sheet, or Android's back. */
  onCancel?: () => void;
}) {
  const cancel = () => { onClose(); onCancel?.(); };
  const spoken = useSpokenTitle(visible);
  const heading = (
    <View style={{ gap: space.xs }}>
      <Text ref={spoken} variant="heading" accessibilityRole="header">{title}</Text>
      {message ? <Text tone="muted">{message}</Text> : null}
    </View>
  );
  return (
    <SheetModal visible={visible} onCancel={cancel} cancelLabel={cancelLabel}>
      <View style={{ marginBottom: space.sm }}>{area ? <Block area={area}>{heading}</Block> : heading}</View>
      {choices.map((c) => (
        <Button key={c.label} label={c.label} kind={c.danger ? 'destructive' : 'secondary'} onPress={() => { onClose(); c.onPress(); }} />
      ))}
    </SheetModal>
  );
}

/** The panel both sheets share: the dimmed page, the slide up (none with Reduce Motion on), and Cancel as its last button. */
function SheetModal({ visible, onCancel, cancelLabel, children }: { visible: boolean; onCancel: () => void; cancelLabel: string; children: ReactNode }) {
  const { radius } = useTheme();
  const color = useColors();
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  // An open keyboard would stay up over the panel's buttons.
  useEffect(() => {
    if (visible) Keyboard.dismiss();
  }, [visible]);
  return (
    <Modal visible={visible} transparent animationType={still ? 'none' : 'fade'} statusBarTranslucent navigationBarTranslucent onRequestClose={onCancel}>
      <Pressable testID="choice-backdrop" accessible={false} importantForAccessibility="no" accessibilityElementsHidden onPress={onCancel} style={{ flex: 1, backgroundColor: color.scrim }} />
      <Animated.View accessibilityViewIsModal onAccessibilityEscape={onCancel} entering={still ? undefined : SlideInDown.duration(duration.sheet).easing(Easing.out(Easing.cubic))}
        style={{ backgroundColor: color.bg, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, padding: space.lg, gap: space.sm, paddingBottom: insets.bottom + space.lg }}>
        {children}
        <Button label={cancelLabel} kind="quiet" onPress={onCancel} />
      </Animated.View>
    </Modal>
  );
}

export type SheetAction = {
  label: string; onPress: () => void;
  icon?: IconName;
  /** Something that deletes or removes: drawn in the danger colour. Ask first, with `useConfirm`, if Undo cannot put it back. */
  danger?: boolean;
};

/**
 * The things that can be done to one item, as a list that slides up from a "More" button: a symbol and two or three words
 * each, Cancel last. Use it when a row or card has more actions than fit beside it; a page's one main action still has its
 * own button. Each action closes the sheet, then acts.
 */
export function ActionSheet({ title, actions, cancelLabel = 'Cancel', visible, onClose }: {
  /** What the actions apply to, such as the item's name. */
  title?: string;
  actions: SheetAction[]; cancelLabel?: string; visible: boolean; onClose: () => void;
}) {
  const color = useColors();
  const spoken = useSpokenTitle(visible);
  return (
    <SheetModal visible={visible} onCancel={onClose} cancelLabel={cancelLabel}>
      {title ? <Text ref={spoken} variant="heading" accessibilityRole="header">{title}</Text> : null}
      <ListGroup>
        {actions.map((a) => (
          <Pressable key={a.label} onPress={() => { onClose(); a.onPress(); }} accessibilityRole="button" accessibilityLabel={a.label}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: rowHeight, paddingHorizontal: space.lg, paddingVertical: space.sm,
              backgroundColor: pressed ? color.fill : 'transparent' })}>
            {a.icon ? <Icon name={a.icon} size={20} tint={a.danger ? color.danger : color.ink} /> : null}
            <Text variant="bodyStrong" tone={a.danger ? 'danger' : 'ink'} style={{ flex: 1 }}>{a.label}</Text>
          </Pressable>
        ))}
      </ListGroup>
    </SheetModal>
  );
}

export type Question = { title: string; message?: string; area?: Area; confirm: string; cancelLabel?: string };

/**
 * Asks before something is deleted for good. `ask` opens a `ChoiceSheet` with one red answer and resolves true for it, false
 * for Cancel. Render `sheet` once anywhere in the screen. The sheet keeps its words while it fades out.
 *
 *   const [ask, sheet] = useConfirm();
 *   if (!(await ask({ title: 'Delete this entry?', message: 'It cannot be undone.', confirm: 'Delete entry' }))) return;
 */
export function useConfirm(): [(question: Question) => Promise<boolean>, ReactNode] {
  const [shown, setShown] = useState<Question & { visible: boolean; answer: (yes: boolean) => void } | null>(null);
  const ask = useMemo(() => (question: Question) => new Promise<boolean>((answer) => setShown({ ...question, visible: true, answer })), []);
  const sheet = shown ? (
    <ChoiceSheet visible={shown.visible} title={shown.title} message={shown.message} area={shown.area} cancelLabel={shown.cancelLabel}
      choices={[{ label: shown.confirm, danger: true, onPress: () => shown.answer(true) }]}
      onClose={() => setShown({ ...shown, visible: false })} onCancel={() => shown.answer(false)} />
  ) : null;
  return [ask, sheet];
}
