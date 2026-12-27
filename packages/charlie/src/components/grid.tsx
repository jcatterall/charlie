import { Children, isValidElement, useCallback, useContext, useEffect, useImperativeHandle, useMemo, useRef, useState, type ComponentRef, type ReactElement, type ReactNode, type Ref, type RefObject } from 'react';
import { PixelRatio, Pressable, ScrollView, StyleSheet, View, type DimensionValue } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import Sortable from 'react-native-sortables';

import { controlSize, pressFade, space, touch, useColors, useRaised, useStill, useTheme, type Area, type Shape } from '../theme';
import { dropIndex, packCards, resizeTarget, rowPartners, type CardRect, type CardSize } from '../grid';
import { Block, BlockTitle, spokenActions } from './Block';
import { LIFT_MS, StartEditing } from './cardHold';
import { halfWidth } from './halfWidth';
import { showClear } from './inSight';
import { FootRoom, ScrollRefContext } from './layout';
import { Fact } from './patterns';
import { AnimatedPressable, Press, usePress } from './press';
import { Button, Icon, Text, TurningChevron, useOneLine, useStacked, type IconName } from './primitives';
import { Reveal } from './Reveal';
import { useHoldTouches } from './DoubleTap';
import { useSwapGuard } from './taps';

/*
 * A grid of cards each person chooses, orders and sizes, like widgets on a phone's home screen. First written for one
 * app's home screen (as `HomeGrid`, `HomeCard` and `EditBar`), and lifted here so every app shares one. The rules it follows are in
 * `../grid.ts`; the screen keeps the layout, here only drawn and changed.
 */

/** The height every card on a grid shares, half or full width, so the rows line up. */
export const CARD_H = 104;

/** The shorter hold that lifts a card once editing. `LIFT_MS` starts it. */
const EDIT_LIFT_MS = 150;
/** How far the finger that picked a card up goes before it is moving the card, and not only holding it. */
const HOLD_SLOP = 8;
/** How fast the page scrolls, in points a second, for a card carried to its top or bottom. */
const SCROLL_SPEED = 1000;
/** How long the cards wait in the order they were dropped in for it to be saved, before going back. */
const UNSAVED_MS = 1500;

/** By then a card just added is in its place, and the edit bar has the height it has without it. */
const ADDED_MS = 350;

/** Wraps the whole app once, so cards can be dragged. */
export function GestureRoot({ children }: { children: ReactNode }) {
  return <GestureHandlerRootView style={{ flex: 1 }}>{children}</GestureHandlerRootView>;
}

/** The drawn height of a card's one-tap button. It sits in the title row without making the row taller; hitSlop brings its tap area to 48. */
const PILL_H = 30;

/** A one-tap job on a card that needs no sheet, such as starting a sleep. `strong` fills it, for the job that ends a running timer. */
export type CardAction = {
  label: string; onPress: () => void; strong?: boolean; accessibilityLabel?: string;
  /** Shown in place of the word on a half-width card, where the word would leave the title too little room. */
  icon?: IconName;
};

/**
 * One card on a grid, filled with its area's block colour. Half and full width share one height and one left side: the title
 * row, the main figure and its line. A full-width card adds figures down its right side as compact one-line pairs, or
 * `wide`, anything else that uses the width, such as a week of bars. Tapping the card opens what it stands for.
 * `action` is a small button at the end of the title row for a one-tap job, which a screen reader is also offered on the card itself.
 */
export function BlockCard({ size, title, area, shape, value, detail, facts, wide: wideContent, action, onPress, onLongPress, longPressLabel, outlined, label, hint }: {
  size: CardSize; title: string; area: Area; value: ReactNode; detail?: string; action?: CardAction;
  /** A picture drawn beside the title and large in the corner in place of the area's shape. */
  shape?: Shape;
  /** Up to three figures down the right side of a full-width card, so the extra width carries something useful. */
  facts?: { label: string; value: string }[];
  /** What a full-width card draws on its right in place of `facts`. */
  wide?: ReactNode;
  onPress?: () => void;
  /** What a tap does, such as "Waters the basil", read out after the label. */
  hint?: string;
  /** What a long press does. On a `BlockGrid` it starts editing without being given. */
  onLongPress?: () => void;
  /** Offers the long press to a screen reader as an action, in a word or two: "Edit". */
  longPressLabel?: string;
  /** An ink outline, so a state such as a running timer is not shown by colour alone. */
  outlined?: boolean;
  label?: string;
}) {
  const right = size === 'full' ? (wideContent ?? (facts?.length ? (
    <View style={{ maxWidth: '55%', gap: space.xs, justifyContent: 'center' }}>
      {facts.slice(0, 3).map((f) => <Fact key={f.label} label={f.label} value={f.value} inline />)}
    </View>
  ) : null)) : null;
  // The figure and its line each stay on one line and shrink to fit, so a long one neither makes the card taller nor is cut off.
  // At the largest text sizes they wrap, and the card grows.
  const fit = useOneLine();
  // A press held quite still reaches only the card, never the drag layout around it, so without this it would open the card.
  const startEditing = useContext(StartEditing);
  const longPress = onLongPress ?? startEditing;
  // Start gives way to Stop in the same place, where the second tap of a double tap would undo the first.
  const settled = useSwapGuard(action?.label);
  return (
    // The corner shape gives way to whatever fills the right of a full-width card.
    <Block area={area} shape={shape} outlined={outlined} corner={!right} row fill minHeight={CARD_H} onPress={onPress} onLongPress={longPress} delayLongPress={LIFT_MS} label={label ?? title} hint={hint}
      actions={[action && { label: action.accessibilityLabel ?? action.label, onPress: action.onPress }, longPress && longPressLabel ? { label: longPressLabel, onPress: longPress } : null]}>
      <View style={{ flex: 1, gap: space.xs }}>
        <BlockTitle area={area} shape={shape} title={title} right={action ? <CardPill {...action} onPress={() => { if (settled()) action.onPress(); }} /> : null} />
        {typeof value === 'string' ? <Text variant="heading" {...fit}>{value}</Text> : value}
        {detail ? <Text variant="secondary" tone="muted" {...fit}>{detail}</Text> : null}
      </View>
      {right}
    </Block>
  );
}

/**
 * A white card for a grid, for the one or two that are a short list. At full width it has a title, one link and its rows, and grows to
 * fit them. At half width it is a figure and a line at the grid's one card height, and the whole card is the link. With `onCollapse`, a
 * tap on the full card's title folds it to that figure and line, and another opens it. While `editing`, nothing on it can be pressed.
 */
export function ListCard({ size, title, icon, link, value, detail, label, collapsed = false, onCollapse, editing, onLongPress, longPressLabel, minHeight = CARD_H, children }: {
  size: CardSize; title: string;
  /** A picture before the title, such as the one of the page the card's link opens. */
  icon?: IconName;
  /** `spoken` says where it goes when its word alone does not: "All" is "All of this week's tasks". */
  link: { label: string; spoken?: string; onPress: () => void };
  /** The figure of the half card, and of the full one while it is collapsed, and the line that goes with it. */
  value: ReactNode; detail?: string;
  /** Read aloud for the half or collapsed card in place of its title, figure and line, when the figure is not words. */
  label?: string;
  /** Whether the full card is folded to its title, figure and line. */
  collapsed?: boolean;
  /** Lets a tap on the full card's title fold and open it, with an arrow that turns. */
  onCollapse?: (collapsed: boolean) => void;
  editing?: boolean;
  /** What a long press does. On a `BlockGrid` it starts editing without being given. */
  onLongPress?: () => void;
  /** Offers the long press to a screen reader as an action, in a word or two: "Edit". */
  longPressLabel?: string;
  /** For a grid of cards of your own that are not `CARD_H` high. */
  minHeight?: number;
  /** The full card's rows, each under a thin line. */
  children?: ReactNode;
}) {
  const color = useColors();
  const { radius } = useTheme();
  const fit = useOneLine();
  const startEditing = useContext(StartEditing);
  const longPress = onLongPress ?? startEditing;
  // What comes up under the finger as the card folds or opens takes no second tap.
  const holdTouches = useHoldTouches();
  const folded = size === 'full' && collapsed;
  const spoken = label ?? [title, typeof value === 'string' ? value : null, detail].filter(Boolean).join(', ');
  const box = { flex: 1, minHeight: folded ? undefined : minHeight, backgroundColor: color.surface, borderRadius: radius.lg, paddingHorizontal: space.lg } as const;
  const heading = (header?: boolean) => {
    const words = <Text variant="bodyStrong" accessibilityRole={header ? 'header' : undefined} style={{ flexShrink: 1 }}>{title}</Text>;
    return icon ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, flexShrink: 1 }}><Icon name={icon} />{words}</View> : words;
  };
  const press = {
    onLongPress: longPress, delayLongPress: LIFT_MS, accessibilityRole: 'button',
    ...spokenActions([longPress && longPressLabel ? { label: longPressLabel, onPress: longPress } : null]),
  } as const;

  if (size === 'half') {
    const look = { ...box, paddingVertical: space.md, gap: space.xs };
    const inside = (
      <>
        {heading()}
        {typeof value === 'string' ? <Text variant="heading" {...fit}>{value}</Text> : value}
        {detail ? <Text variant="secondary" tone="muted">{detail}</Text> : null}
      </>
    );
    return editing ? <View accessible accessibilityLabel={spoken} style={look}>{inside}</View>
      : <Press fade="slight" {...press} onPress={link.onPress} accessibilityLabel={spoken} accessibilityHint={link.spoken ?? link.label} style={look}>{inside}</Press>;
  }
  return (
    <View style={{ ...box, paddingVertical: space.sm }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: space.md, minHeight: touch }}>
        {onCollapse && !editing ? (
          <Press fade="strong" {...press} onPress={() => { holdTouches(); onCollapse(!folded); }} accessibilityLabel={folded ? spoken : title} accessibilityState={{ expanded: !folded }}
            style={{ flexGrow: 1, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: touch }}>
            {heading()}
            <TurningChevron open={!folded} />
          </Press>
        ) : heading(true)}
        {editing ? null : (
          <Press fade="strong" {...press} onPress={link.onPress} accessibilityLabel={link.spoken ?? link.label} style={{ minHeight: touch, minWidth: touch, alignItems: 'flex-end', justifyContent: 'center' }}>
            <Text variant="section" tone="accent">{link.label}</Text>
          </Press>
        )}
      </View>
      {folded ? (
        // The title above says it all to a screen reader.
        <View testID="list-card-line" accessibilityElementsHidden={!editing} importantForAccessibility={editing ? 'auto' : 'no-hide-descendants'}
          style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.sm, paddingBottom: space.sm }}>
          {typeof value === 'string' ? <Text variant="secondary" weight="700">{value}</Text> : value}
          {detail ? <Text variant="secondary" tone="muted" style={{ flexShrink: 1 }}>{detail}</Text> : null}
        </View>
      ) : null}
      <Reveal open={!folded}>
        <View testID="list-card-rows" pointerEvents={editing ? 'none' : 'auto'} accessibilityElementsHidden={editing} importantForAccessibility={editing ? 'no-hide-descendants' : 'auto'}>
          {Children.toArray(children).map((row, i) => <View key={isValidElement(row) ? row.key : i} style={{ borderTopWidth: 1, borderTopColor: color.line }}>{row}</View>)}
        </View>
      </Reveal>
    </View>
  );
}

function CardPill({ label, onPress, strong, accessibilityLabel, icon }: CardAction) {
  const color = useColors();
  const raised = useRaised();
  const { radius } = useTheme();
  const ink = strong ? color.onPrimary : color.ink;
  const { style: pressed, ...press } = usePress();
  return (
    <AnimatedPressable {...press} onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} hitSlop={(touch - PILL_H) / 2}
      // The negative margin keeps the title row at the title's height, so the pill costs the card no height.
      style={[{ minHeight: PILL_H, marginVertical: -(PILL_H - 20) / 2, paddingHorizontal: space.md, borderRadius: radius.pill, justifyContent: 'center',
        backgroundColor: strong ? color.primary : raised }, pressed]}>
      {icon ? <Icon name={icon} size={14} tint={ink} /> : <Text variant="secondary" weight="700" style={{ color: ink }}>{label}</Text>}
    </AnimatedPressable>
  );
}

/**
 * `resizable: false` is a card that only makes sense at one width, so it has no resize handle. `removable: false` is a card that is
 * always there, so it has no remove badge.
 */
export type GridItem = { key: string; size: CardSize; label: string; children: ReactNode; resizable?: boolean; removable?: boolean };

/**
 * Lets a screen place a card carried in from the edit bar. `hover` opens a dashed gap where it would land, with the other cards
 * sliding aside as it moves, as when a card on the grid is dragged; null closes the gap. `indexAt` is the place in the list a card
 * dropped at a point should take, and after a hover it is where the gap is. `height` is the carried card's own, as `EditBar` gives it;
 * without it the gap is the grid's `cardHeight`.
 */
export type GridHandle = {
  indexAt: (x: number, y: number) => Promise<number>;
  hover: (at: { x: number; y: number; size: CardSize; height?: number } | null) => void;
};

/**
 * The cards, two half-width cards to a row. A long press on any card starts editing and picks the card up, like widgets
 * on a phone. The lifted card follows the finger, the others slide aside as it passes, a dashed slot shows where it will
 * land, and the page scrolls when it nears the top or bottom. Cards can also be made half or full width, or removed. Every
 * change can also be made without dragging, through the screen reader's actions on each card.
 */
export function BlockGrid({ items, editing, onEdit, onMove, onOrder, onResize, onRemove, onLift, cardHeight = CARD_H, ref }: {
  ref?: Ref<GridHandle>;
  items: GridItem[]; editing: boolean;
  onEdit: () => void;
  /** Moves one card, for the screen reader's "Move earlier" and "Move later". */
  onMove: (from: number, to: number) => void;
  /** The order of the cards after a drag, by key. */
  onOrder: (keys: string[]) => void;
  onResize: (key: string) => void;
  onRemove: (key: string) => void;
  /** Called as a card is picked up and each time it changes place, for a haptic tap. */
  onLift?: () => void;
  /** How tall the gap for a carried card is when `hover` is given no height, for a grid of cards of your own that are not `CARD_H` high. */
  cardHeight?: number;
}) {
  const color = useColors();
  const { radius } = useTheme();
  // At the largest text sizes half a row is too narrow for a figure, so every card takes a full row.
  const stacked = useStacked();
  const scrollRef = useContext(ScrollRefContext);
  const grid = useRef<ComponentRef<typeof View>>(null);
  const [gridWidth, setGridWidth] = useState(lastGridWidth);
  const gap = space.md;
  const keys = items.map((i) => i.key);
  const cells = useRef(new Map<string, ComponentRef<typeof View>>());
  // Each card's own height, by key and size, as last laid out without being stretched.
  const [natural, setNatural] = useState<Record<string, number>>({});
  const tag = (item: GridItem) => `${item.key}:${item.size}`;
  const partners = stacked ? new Map<number, number>() : rowPartners(items);
  // Two half-width cards on a row are drawn at the height of the taller. The drag layout places each card at its own measured
  // height and cannot stretch one, so the shorter card is given the taller one's height. The taller is left alone, which is
  // how a change in its height is noticed.
  const stretchTo = (index: number) => {
    const other = partners.get(index);
    if (other == null) return undefined;
    const own = natural[tag(items[index]!)], theirs = natural[tag(items[other]!)];
    return own != null && theirs != null && theirs > own + 0.5 ? theirs : undefined;
  };
  const measure = async () => {
    const rects = await Promise.all(keys.map((k) => new Promise<CardRect | null>((done) => {
      const node = cells.current.get(k);
      if (!node) return done(null);
      // A card that goes away mid-drag never answers, and must not hold the drop up.
      const giveUp = setTimeout(() => done(null), 300);
      node.measureInWindow((cx, cy, w, h) => { clearTimeout(giveUp); done({ x: cx, y: cy, w, h }); });
    })));
    return rects.map((r, i) => (r ? { ...r, size: items[i]!.size } : null));
  };
  // The gap for a card carried in from the edit bar. Where it goes is worked out from the cards' places before it opened,
  // so the cards moving aside never move the gap.
  const [ghost, setGhost] = useState<{ index: number; size: CardSize; height?: number } | null>(null);
  const before = useRef<Awaited<ReturnType<typeof measure>> | null>(null);
  const measuring = useRef(false);
  // After a drop the gap stays until the new card arrives in `items`, so the cards do not slide back and forward again.
  const landing = useRef(false);
  const landingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!landing.current) return;
    landing.current = false;
    if (landingTimer.current) clearTimeout(landingTimer.current);
    setGhost(null);
  }, [keys.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (landingTimer.current) clearTimeout(landingTimer.current); }, []);
  useImperativeHandle(ref, () => ({
    hover: async (at) => {
      if (!at) {
        before.current = null;
        if (!landing.current) setGhost(null);
        return;
      }
      if (!before.current) {
        if (measuring.current) return;
        measuring.current = true;
        before.current = await measure();
        measuring.current = false;
      }
      const index = dropIndex(before.current, at.x, at.y);
      setGhost((g) => {
        if (g && g.index === index && g.size === at.size) return g.height === at.height ? g : { ...g, height: at.height };
        onLift?.();
        return { index, size: at.size, height: at.height };
      });
    },
    indexAt: async (x, y) => {
      if (before.current) {
        const index = dropIndex(before.current, x, y);
        before.current = null;
        landing.current = true;
        // In case the screen does not add the card after all.
        landingTimer.current = setTimeout(() => { if (landing.current) { landing.current = false; setGhost(null); } }, 1500);
        return index;
      }
      return dropIndex(await measure(), x, y);
    },
  }));
  // The drag layout keeps the order a card was dropped in, and takes another only when the order of its children changes. So the
  // cards are drawn in the dropped order until the saved one arrives. When packing puts them back as they were, none ever does,
  // and drawing them in the dropped order first is what makes the way back a change, which the cards then slide through.
  const saved = keys.join();
  const [dropped, setDropped] = useState<{ from: string; order: string[] } | null>(null);
  const drawn = dropped?.from === saved && !ghost ? dropped.order : keys;
  useEffect(() => {
    if (!dropped) return;
    const packed = packCards(dropped.order.map((k) => items[keys.indexOf(k)]).filter((i) => i != null)).map((i) => i.key).join();
    if (dropped.from !== saved || packed === saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the dropped order has to be drawn before the saved one
      setDropped(null);
      return;
    }
    // In case the drop could not be saved.
    const timer = setTimeout(() => setDropped(null), UNSAVED_MS);
    return () => clearTimeout(timer);
  }, [dropped, saved]); // eslint-disable-line react-hooks/exhaustive-deps
  // A card picked up near the top or bottom of the page must not set it scrolling, and the cards moving, under a finger that is still.
  const heldAt = useRef<{ x: number; y: number } | null>(null);
  const [carrying, setCarrying] = useState(false);
  const follow = (x: number, y: number) => {
    heldAt.current ??= { x, y };
    if (!carrying && Math.hypot(x - heldAt.current.x, y - heldAt.current.y) > HOLD_SLOP) setCarrying(true);
  };
  // A card added from the edit bar goes where there is room for it, often behind the bar or off the page.
  const still = useStill();
  const covered = useContext(FootRoom);
  const page = useRef({ still, covered });
  useEffect(() => { page.current = { still, covered }; });
  const known = useRef(keys);
  useEffect(() => {
    const added = keys.filter((k) => !known.current.includes(k));
    known.current = keys;
    if (!editing || added.length !== 1) return;
    const timer = setTimeout(() => showClear(scrollRef?.current, cells.current.get(added[0]!), page.current.covered, !page.current.still), ADDED_MS);
    return () => clearTimeout(timer);
  }, [saved]); // eslint-disable-line react-hooks/exhaustive-deps
  // Widths in points once the grid is measured: the drag layout places each card itself, so it needs real sizes.
  const widthOf = (asked: CardSize): DimensionValue => {
    const size = stacked ? 'full' : asked;
    return gridWidth ? (size === 'half' ? halfWidth(gridWidth, gap, PixelRatio.get()) : gridWidth) : size === 'half' ? '48%' : '100%';
  };

  // Until the grid's width is known the cards sit in a plain wrapping row: the drag layout measures each card once, and a card first measured at a guessed width keeps that wrong height.
  const cards = items.map((item, index) => (
    <Cell key={item.key} item={item} register={(node) => { if (node) cells.current.set(item.key, node); else cells.current.delete(item.key); }} index={index} count={items.length} editing={editing} width={widthOf(item.size)} gridWidth={gridWidth} grid={grid}
      minHeight={stretchTo(index)} onHeight={(h) => setNatural((n) => (Math.abs((n[tag(item)] ?? 0) - h) < 0.5 ? n : { ...n, [tag(item)]: h }))}
      onMoveBy={(by) => onMove(index, index + by)} onResize={() => onResize(item.key)} onRemove={() => onRemove(item.key)} />
  ));
  if (drawn !== keys) cards.sort((a, b) => drawn.indexOf(String(a.key)) - drawn.indexOf(String(b.key)));
  if (ghost) {
    cards.splice(Math.min(ghost.index, cards.length), 0, (
      <View key={GHOST} pointerEvents="none" testID="block-grid-gap" style={{ width: widthOf(ghost.size), height: ghost.height ?? cardHeight, borderRadius: radius.lg, borderWidth: 2, borderStyle: 'dashed',
        borderColor: color.accent, backgroundColor: color.press }} />
    ));
  }

  // The drag layout names a card by the key React gives it in a list, such as ".$rain".
  const ownKey = new Map(Children.toArray(cards).map((c, i) => [(c as ReactElement).key, String(cards[i]!.key)]));

  return (
    // There while editing too: a press that lost its long press as it began would open the card once the finger lifts.
    <StartEditing.Provider value={() => { if (editing) return; onLift?.(); onEdit(); }}>
    <View ref={grid} onLayout={(e) => { lastGridWidth = e.nativeEvent.layout.width; setGridWidth(lastGridWidth); }}>
      {gridWidth ? (
        <Sortable.Flex flexDirection="row" flexWrap="wrap" gap={gap} overflow="visible"
        dragActivationDelay={editing ? EDIT_LIFT_MS : LIFT_MS} activeItemScale={1.04} inactiveItemOpacity={1} inactiveItemScale={1}
        scrollableRef={scrollRef ?? undefined} autoScrollEnabled={!!scrollRef} autoScrollActivationOffset={[90, 220]} autoScrollMaxVelocity={carrying ? SCROLL_SPEED : 0}
        // Snapping centres the card on the finger, so a tall card held by its lower half swapped with the one below before the finger moved.
        enableActiveItemSnap={false}
        showDropIndicator dropIndicatorStyle={{ borderRadius: radius.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: color.accent, backgroundColor: color.press }}
        onDragMove={({ touchData }) => follow(touchData.absoluteX, touchData.absoluteY)}
        onDragStart={() => { onLift?.(); if (!editing) onEdit(); }}
        onOrderChange={() => onLift?.()}
        // `indexToKey` is the order on screen. The library's own `order` says nothing moved whenever the dragged card ends at the place it
        // was lifted from, though others may have, and the page and the saved order would then differ until the next drag.
        onDragEnd={({ indexToKey }) => {
          heldAt.current = null;
          setCarrying(false);
          const next = indexToKey.map((k) => ownKey.get(k) ?? GHOST).filter((k) => k !== GHOST);
          if (next.join() === drawn.join()) return;
          setDropped({ from: saved, order: next });
          onOrder(next);
        }}>
        {cards}
      </Sortable.Flex>
      ) : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>{cards}</View>}
    </View>
    </StartEditing.Provider>
  );
}

/** The key of the gap held open for a card carried in from the edit bar; never a card's own key. */
const GHOST = '__carried__';

/**
 * The width the last grid was measured at. Every grid is as wide as the page, so a new one starts from it: a screen that draws
 * a fresh grid for each period would otherwise show its cards in a plain row for a moment before they took their places.
 */
let lastGridWidth = 0;

function Cell({ item, index, count, editing, width, minHeight, gridWidth, grid, register, onHeight, onMoveBy, onResize, onRemove }: {
  register: (node: ComponentRef<typeof View> | null) => void;
  item: GridItem; index: number; count: number; editing: boolean;
  width: DimensionValue; gridWidth: number; grid: RefObject<ComponentRef<typeof View> | null>;
  /** The height of the taller card on the same row, when this one is the shorter. */
  minHeight?: number;
  /** Reports the card's own height: every height while it is not stretched, and while stretched only one that outgrows the stretch. */
  onHeight: (height: number) => void;
  onMoveBy: (by: -1 | 1) => void;
  onResize: () => void;
  onRemove: () => void;
}) {
  const color = useColors();
  const { radius } = useTheme();
  const cell = useRef<ComponentRef<typeof View>>(null);
  const [x, setX] = useState(0);
  // The size the card would snap to while its resize handle is dragged, drawn as an outline.
  const [preview, setPreview] = useState<CardSize | null>(null);
  const showPreview = (size: CardSize | null) => {
    // How far the card sits from the grid's left edge, so a full-width outline starts at that edge.
    if (size && !preview) cell.current?.measureInWindow((cx) => grid.current?.measureInWindow((gx) => setX(cx - gx)));
    setPreview(size);
  };
  const half = item.size === 'half';
  const actions = [
    ...(index > 0 ? [{ name: 'earlier', label: 'Move earlier' }] : []),
    ...(index < count - 1 ? [{ name: 'later', label: 'Move later' }] : []),
    ...(item.resizable === false ? [] : [{ name: 'resize', label: half ? 'Make full width' : 'Make half width' }]),
    ...(item.removable === false ? [] : [{ name: 'remove', label: 'Remove' }]),
  ];

  return (
    <View ref={(node) => { cell.current = node; register(node); }} testID={`grid-card-${item.key}`}
      accessible={editing} accessibilityLabel={editing ? (item.resizable === false ? item.label : `${item.label}, ${half ? 'half' : 'full'} width`) : undefined}
      accessibilityActions={editing ? actions : undefined}
      onAccessibilityAction={(e) => {
        const name = e.nativeEvent.actionName;
        if (name === 'earlier') onMoveBy(-1);
        else if (name === 'later') onMoveBy(1);
        else if (name === 'resize') onResize();
        else if (name === 'remove') onRemove();
      }}
      onLayout={(e) => {
        const h = e.nativeEvent.layout.height;
        if (minHeight == null || h > minHeight + 0.5) onHeight(h);
      }}
      style={{ width, minHeight }}>
      <View pointerEvents={editing ? 'none' : 'auto'} style={{ flex: 1 }}>{item.children}</View>
      {editing ? (
        <>
          <View pointerEvents="none" style={{ position: 'absolute', top: -3, left: -3, right: -3, bottom: -3, borderRadius: radius.lg + 3, borderWidth: 2,
            borderStyle: 'dashed', borderColor: color.subtle }} />
          {item.removable === false ? null : <Badge icon="minus" label={`Remove ${item.label}`} onPress={onRemove} corner="topLeft" />}
          {item.resizable === false ? null : (
            <ResizeHandle label={half ? `Make ${item.label} full width` : `Make ${item.label} half width`} size={item.size} gridWidth={gridWidth}
              onPreview={showPreview} onResize={onResize} />
          )}
        </>
      ) : null}
      {editing && preview && preview !== item.size ? (
        <View pointerEvents="none" testID={`resize-preview-${item.key}`} style={{ position: 'absolute', top: -3, bottom: -3, borderRadius: radius.lg + 3, borderWidth: 2,
          borderColor: color.accent, backgroundColor: color.press, left: (preview === 'full' ? -x : 0) - 3, width: gridWidth * (preview === 'full' ? 1 : 0.485) + 6 }} />
      ) : null}
    </View>
  );
}

const BADGE = 28;

/**
 * The resize handle on a card's bottom-right corner while editing. Drag it out to make the card a full row, or in to make it
 * half width, with an outline showing the size it will snap to; a tap also switches the size.
 */
function ResizeHandle({ label, size, gridWidth, onPreview, onResize }: {
  label: string; size: CardSize; gridWidth: number; onPreview: (size: CardSize | null) => void; onResize: () => void;
}) {
  const handlers = useRef({ onPreview, onResize });
  useEffect(() => {
    handlers.current = { onPreview, onResize };
  });
  const preview = useCallback((to: CardSize | null) => handlers.current.onPreview(to), []);
  const resize = useCallback(() => handlers.current.onResize(), []);
  // The size last shown, so the page draws again only when it changes and not at every step of the finger.
  const shown = useSharedValue<CardSize | null>(null);
  // The handlers read the ref when the gesture fires, never while drawing; the rule cannot tell a builder's callbacks from a render.
  /* eslint-disable react-hooks/refs */
  const gesture = useMemo(() => Gesture.Pan().withTestId(`resize-${label}`).minDistance(4)
    .onUpdate((e) => {
      const to = resizeTarget(size, e.translationX, gridWidth);
      if (to === shown.get()) return;
      shown.set(to);
      runOnJS(preview)(to);
    })
    .onEnd((e, ok) => { if (ok && resizeTarget(size, e.translationX, gridWidth) !== size) runOnJS(resize)(); })
    .onFinalize(() => {
      if (shown.get() === null) return;
      shown.set(null);
      runOnJS(preview)(null);
    }), [label, size, gridWidth, shown, preview, resize]);
  /* eslint-enable react-hooks/refs */
  return (
    <GestureDetector gesture={gesture}>
      <View style={{ position: 'absolute', bottom: -10, right: -10 }}>
        <Badge icon="resize" label={label} onPress={onResize} />
      </View>
    </GestureDetector>
  );
}

/**
 * A small round control on a card's corner while editing: remove at the top left, as on a phone, and resize at the bottom right,
 * so neighbouring cards' controls never touch. It looks small, but its tap area is the full 48 points.
 */
function Badge({ icon, label, onPress, corner }: { icon: IconName; label: string; onPress: () => void; corner?: 'topLeft' }) {
  const color = useColors();
  const size = BADGE;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={(touch - size) / 2}
      style={({ pressed }) => ({ ...(corner === 'topLeft' ? { position: 'absolute', top: -10, left: -10 } : {}), width: size, height: size, borderRadius: size / 2, backgroundColor: color.primary,
        alignItems: 'center', justifyContent: 'center', opacity: pressed ? pressFade.medium : 1 })}>
      <Icon name={icon} size={13} tint={color.onPrimary} />
    </Pressable>
  );
}

/**
 * The bar docked at the foot of a screen while its cards are being edited (`Screen`'s `dock`), like a home screen's: the cards
 * that can be added, on as many rows as they need up to a limit, then scrolling, and Done. It stays put however far the cards are scrolled, so adding one never means scrolling to the end.
 */
export function EditBar({ add, onAdd, onDrop, onHover, onDone, onReset, doneLabel = 'Done', resetLabel = 'Reset cards', addLabel = (label) => `Add ${label} card` }: {
  /**
   * The cards that can be added back. With none left the bar is only Done, at the right.
   * `preview` draws the card itself, at the `size` it would be added at, to be carried in place of its pill: the person sees
   * what they are placing, as when a card already on the page is dragged.
   */
  add: { key: string; label: string; size?: CardSize; preview?: () => ReactNode }[];
  /** A tap adds the card at the end. */
  onAdd: (key: string) => void;
  /** A pill pulled out of the bar and let go over the page, with the point on screen where it was dropped. */
  onDrop?: (key: string, x: number, y: number) => void;
  /**
   * Where a carried pill is as it moves: the point on screen once it is pulled far enough out of the bar to be placed, and null
   * while it is still in the bar or is put back. A screen passes it to `BlockGrid`'s `hover`, so the cards make room as it passes.
   * `height` is that of the card `preview` draws, so the gap is as tall as the card.
   */
  onHover?: (key: string, at: { x: number; y: number; height?: number } | null) => void;
  onDone: () => void;
  /** Puts the cards back as they first were. Reset and Done then share a row of their own under the cards that can be added. */
  onReset?: () => void;
  doneLabel?: string; resetLabel?: string;
  /** What a screen reader says for a pill. */
  addLabel?: (label: string) => string;
}) {
  const color = useColors();
  const { radius } = useTheme();
  // Adding a card moves the next one's pill into its place, where the second tap of a double tap would add that too.
  const settled = useSwapGuard(add.map((c) => c.key).join());
  // As the bar goes, what stood over it, such as a toast with Undo, comes down to where Done was.
  const hold = useHoldTouches();
  const done = () => { hold(); onDone(); };
  const bar = useRef<ComponentRef<typeof View>>(null);
  const origin = useSharedValue<{ x: number; y: number } | null>(null);
  // The pill being carried. It follows the finger without the page being drawn again: `finger` is where it is on the screen, and
  // `origin` where the bar is, null until that is known.
  const [carried, setCarried] = useState<string | null>(null);
  const finger = useSharedValue({ x: 0, y: 0 });
  // The bar is as wide as the page's cards, so a carried card is drawn at the width it will have once placed.
  const [barWidth, setBarWidth] = useState(0);
  // Stacked, a half-width card is carried narrower than it will stand, so its height is not the one it will have.
  const stacked = useStacked();
  const heldHeight = useRef<number>(undefined);
  const [pillsHeight, setPillsHeight] = useState(0);
  const scrolls = pillsHeight > PILLS_MAX;
  const held = carried ? add.find((c) => c.key === carried) : undefined;
  const card = held?.preview && barWidth ? held.preview() : null;
  const cardWidth = held?.size === 'half' ? Math.floor((barWidth - space.md) / 2) : barWidth;
  const asCard = !!card;
  const follows = useAnimatedStyle(() => {
    const o = origin.get(), f = finger.get();
    const x = f.x - (o?.x ?? 0), y = f.y - (o?.y ?? 0);
    return {
      opacity: o ? 1 : 0,
      // A card is centred on the finger and kept within the page's sides; a pill sits just above it.
      transform: [{ translateX: asCard ? Math.max(0, Math.min(barWidth - cardWidth, x - cardWidth / 2)) : x - 60 }, { translateY: asCard ? y : y - controlSize - 8 }],
    };
  });
  return (
    <View ref={bar} testID="edit-bar" onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)} style={{ ...(onReset ? null : { flexDirection: 'row', alignItems: 'center' }), gap: space.sm, marginHorizontal: space.lg, marginBottom: space.sm, paddingLeft: add.length ? space.md : space.sm, paddingRight: space.sm,
      alignSelf: add.length || onReset ? undefined : 'flex-end',
      paddingVertical: space.sm, borderRadius: radius.lg, backgroundColor: color.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: color.line,
      shadowColor: color.shadow, shadowOpacity: 0.16, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 8 }}>
      {add.length ? (
        <ScrollView testID="edit-bar-scroll" scrollEnabled={scrolls} onContentSizeChange={(_, h) => setPillsHeight(h)} style={{ flex: onReset ? undefined : 1, flexGrow: onReset ? 0 : 1, maxHeight: PILLS_MAX }}>
          <View testID="edit-bar-add" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {add.map((c) => (
              <AddPill key={c.key} label={c.label} spoken={addLabel(c.label)} hold={scrolls} onPress={() => { if (settled()) onAdd(c.key); }}
                finger={finger}
                onLift={onDrop ? () => {
                  origin.set(null);
                  heldHeight.current = undefined;
                  bar.current?.measureInWindow((x, y) => origin.set({ x, y }));
                  setCarried(c.key);
                } : undefined}
                onCarry={(x, y, out) => onHover?.(c.key, out ? { x, y, height: heldHeight.current } : null)}
                onLetGo={(x, y, dropped) => { setCarried(null); if (dropped) onDrop?.(c.key, x, y); else onHover?.(c.key, null); }} />
            ))}
          </View>
        </ScrollView>
      ) : null}
      {onReset ? (
        <View testID="edit-bar-foot" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }}>
          <Button label={resetLabel} kind="quiet" size="sm" onPress={onReset} />
          <Button label={doneLabel} size="sm" onPress={done} />
        </View>
      ) : <Button label={doneLabel} size="sm" onPress={done} />}
      {carried && held && card ? (
        <Animated.View pointerEvents="none" testID="edit-bar-carried-card" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          style={[{ position: 'absolute', left: 0, top: 0, width: cardWidth }, follows]}>
          {/* Lifted like a card picked up from the grid. */}
          <View testID="edit-bar-carried-lift" onLayout={(e) => { if (!stacked || held.size !== 'half') heldHeight.current = e.nativeEvent.layout.height; }} style={{ transform: [{ translateY: '-50%' }, { scale: 1.04 }], borderRadius: radius.lg,
            shadowColor: color.shadow, shadowOpacity: 0.25, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 12 }}>
            {card}
          </View>
        </Animated.View>
      ) : carried && held ? (
        <Animated.View pointerEvents="none" testID="edit-bar-carried" style={[{ position: 'absolute', left: 0, top: 0, minHeight: controlSize, flexDirection: 'row', alignItems: 'center',
          gap: space.xs, paddingHorizontal: space.md, borderRadius: radius.pill, backgroundColor: color.primary,
          shadowColor: color.shadow, shadowOpacity: 0.25, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 12 }, follows]}>
          <Icon name="plus" size={14} tint={color.onPrimary} />
          <Text variant="bodyStrong" style={{ color: color.onPrimary }}>{held.label}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Three rows of pills and half of the next, which shows that there are more. */
const PILLS_MAX = 3 * (controlSize + space.sm) + controlSize / 2;
/** The hold that lifts a pill out of a bar that scrolls, where a swipe up on it moves the pills. */
const PILL_LIFT_MS = 250;
const STILL = 10;
/** How far a pill must be pulled up out of the bar before letting go places its card; less than this puts it back. */
const PULL_OUT = 40;

/** One card that can be added: a tap adds it at the end, and pulling it up out of the bar carries it to a chosen place. */
function AddPill({ label, spoken, hold, finger, onPress, onLift, onCarry, onLetGo }: {
  label: string; spoken: string; onPress: () => void;
  /** The bar scrolls, so the pill lifts on a short hold. */
  hold: boolean;
  /** Where the finger is on the screen, kept up to date while the pill is carried. */
  finger: SharedValue<{ x: number; y: number }>;
  onLift?: () => void;
  /** `out` is true once the pill is pulled far enough out of the bar that letting go would place it. */
  onCarry: (x: number, y: number, out: boolean) => void;
  onLetGo: (x: number, y: number, dropped: boolean) => void;
}) {
  const color = useColors();
  const { radius } = useTheme();
  const handlers = useRef({ onPress, onLift, onCarry, onLetGo });
  useEffect(() => {
    handlers.current = { onPress, onLift, onCarry, onLetGo };
  });
  const press = useCallback(() => handlers.current.onPress(), []);
  const lift = useCallback(() => handlers.current.onLift?.(), []);
  const carry = useCallback((x: number, y: number, out: boolean) => handlers.current.onCarry(x, y, out), []);
  const letGo = useCallback((x: number, y: number, dropped: boolean) => handlers.current.onLetGo(x, y, dropped), []);
  const wasOut = useSharedValue(false);
  /* eslint-disable react-hooks/refs -- the handlers read the ref when the gesture fires, never while drawing */
  const gesture = useMemo(() => (hold ? Gesture.Pan().activateAfterLongPress(PILL_LIFT_MS)
    // Only an upward pull starts it, so a sideways slip of the finger on a pill does not carry it off.
    : Gesture.Pan().activeOffsetY(-10).failOffsetX([-16, 16])).withTestId(`add-${label}`)
    .onStart((e) => {
      finger.set({ x: e.absoluteX, y: e.absoluteY });
      wasOut.set(false);
      runOnJS(lift)();
    })
    .onUpdate((e) => {
      finger.set({ x: e.absoluteX, y: e.absoluteY });
      const out = e.translationY < -PULL_OUT;
      // Still in the bar, there is nothing to say.
      if (out || wasOut.get()) runOnJS(carry)(e.absoluteX, e.absoluteY, out);
      wasOut.set(out);
    })
    .onEnd((e, ok) => {
      if (!ok) return;
      runOnJS(letGo)(e.absoluteX, e.absoluteY, e.translationY < -PULL_OUT);
      // A slow tap is long enough to lift the pill, and still adds its card.
      if (hold && Math.hypot(e.translationX, e.translationY) < STILL) runOnJS(press)();
    })
    .onFinalize((e, ok) => { if (!ok) runOnJS(letGo)(e.absoluteX, e.absoluteY, false); }), [label, hold, finger, wasOut, press, lift, carry, letGo]);
  /* eslint-enable react-hooks/refs */
  const pill = (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={spoken} hitSlop={4}
      style={({ pressed }) => ({ minHeight: controlSize, flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.md, borderRadius: radius.pill,
        backgroundColor: color.fill, opacity: pressed ? pressFade.medium : 1 })}>
      <Icon name="plus" size={14} tint={color.ink} />
      <Text variant="bodyStrong">{label}</Text>
    </Pressable>
  );
  return onLift ? <GestureDetector gesture={gesture}>{pill}</GestureDetector> : pill;
}
