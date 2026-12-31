import type { ReactNode } from 'react';
import { View } from 'react-native';

import { space, useColors, useOptionalArea, useTheme, type Area } from '../theme';
import { Press } from './press';
import { Card, Icon, Text } from './primitives';

/** The first letters of a name's first two words, in capitals: "Ada Okoro" is "AO", "Ben" is "B". */
export function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => [...word][0]?.toUpperCase() ?? '').join('');
}

/**
 * A person, as their initials on a round patch, read aloud as their name. It is a signpost, not a portrait: put the name in
 * words wherever the person matters ("by Ada"), because initials alone are a code. With `area` the patch takes that area's
 * block. The patch grows with the phone's text size rather than cutting its letters. A `picture` takes the initials' place and
 * fills the patch.
 */
export function Avatar({ name, area, size = 40, ringed, picture }: {
  name: string; area?: Area; size?: number; picture?: ReactNode;
  /** A ring in the surface colour, for avatars that overlap. */
  ringed?: boolean;
}) {
  const color = useColors();
  const { radius } = useTheme();
  const look = useOptionalArea(area);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={name} testID={`avatar-${name}`}
      style={{ minWidth: size, minHeight: size, paddingHorizontal: space.xs, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
        backgroundColor: look ? look.block : color.fill, borderWidth: ringed ? 2 : 0, borderColor: color.surface,
        ...(picture ? { width: size, height: size, paddingHorizontal: 0, overflow: 'hidden' } : null) }}>
      {picture ?? <Text variant={size < 36 ? 'caption' : 'section'} weight="700">{initials(name)}</Text>}
    </View>
  );
}

const FACE = 56;
/** Room for three across on the narrowest phone, and for most first names on one line. */
const FACE_COLUMN = 92;
/** A name may be wider than its face, so the row starts this far out for the first face to line up with the text in the cards around it. */
const FACE_INSET = (FACE_COLUMN - FACE) / 2;

export type PeopleCardPerson = {
  key: string; name: string;
  /** What they are here, under the name: "Owner", "You". */
  line?: string;
  picture?: ReactNode; area?: Area;
  /** Asked, and not here yet: a dashed circle in place of the person. */
  waiting?: boolean;
  onPress?: () => void;
};

/** A dashed circle for somebody who is not here. */
function EmptyFace({ icon }: { icon: 'plus' | 'timer' }) {
  const color = useColors();
  const { radius } = useTheme();
  return (
    <View style={{ width: FACE, height: FACE, borderRadius: radius.pill, borderWidth: 2, borderStyle: 'dashed', borderColor: color.outline, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={24} />
    </View>
  );
}

function PersonFace({ name, line, face, onPress }: { name: string; line?: string; face: ReactNode; onPress?: () => void }) {
  const label = [name, line].filter(Boolean).join(', ');
  const look = { width: FACE_COLUMN, alignItems: 'center', gap: space.xxs } as const;
  const content = (
    <>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{face}</View>
      <Text variant="secondary" weight="700" align="center" numberOfLines={2}>{name}</Text>
      {line ? <Text variant="caption" tone="muted" align="center">{line}</Text> : null}
    </>
  );
  if (!onPress) return <View accessible accessibilityLabel={label} style={look}>{content}</View>;
  return <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={look}>{content}</Press>;
}

/**
 * Everybody who shares something, as round faces with the name and what they are under each. It is the same card for a person who may
 * change who is here and one who may not: without `onPress` a face is only read, and without `onAdd` there is no dashed circle to add
 * somebody. `children` go under the faces, such as what to do about somebody still `waiting`.
 */
export function PeopleCard({ people, onAdd, addLabel = 'Invite', children }: { people: PeopleCardPerson[]; onAdd?: () => void; addLabel?: string; children?: ReactNode }) {
  return (
    <Card style={{ gap: space.lg }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -FACE_INSET, rowGap: space.lg }}>
        {people.map(({ key, name, line, picture, area, waiting, onPress }) => (
          <PersonFace key={key} name={name} line={line} onPress={onPress} face={waiting ? <EmptyFace icon="timer" /> : <Avatar name={name} area={area} picture={picture} size={FACE} />} />
        ))}
        {onAdd ? <PersonFace name={addLabel} onPress={onAdd} face={<EmptyFace icon="plus" />} /> : null}
      </View>
      {children}
    </Card>
  );
}

export type CanItem = { can: boolean; text: string };

/** What somebody may and may not do, a tick or a cross beside each, for a page where one kind of access is chosen over another. */
export function CanList({ items }: { items: CanItem[] }) {
  const color = useColors();
  return (
    <Card style={{ gap: space.md }}>
      {items.map(({ can, text }) => (
        <View key={text} accessible accessibilityLabel={`${can ? 'Can' : 'Cannot'}: ${text}`} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Icon name={can ? 'check' : 'close'} size={20} tint={can ? color.accent : color.muted} />
          <Text style={{ flex: 1 }} tone={can ? undefined : 'muted'}>{text}</Text>
        </View>
      ))}
    </Card>
  );
}

export type Person = { name: string; area?: Area };

/** "Ada", "Ada and Ben", "Ada, Ben and Cleo", "Ada, Ben and 2 more". */
function namesOf(people: Person[], shown: number): string {
  const names = people.slice(0, shown).map((p) => p.name);
  const more = people.length - shown;
  if (more > 0) return `${names.join(', ')} and ${more} more`;
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0] ?? '';
}

/**
 * The people who share something, overlapping in a row, with "+2" for those past `max`. A screen reader hears their names
 * as one sentence. `named` writes the same sentence beside the avatars, which is the form to prefer wherever there is room.
 */
export function AvatarStack({ people, max = 3, size = 32, named }: { people: Person[]; max?: number; size?: number; named?: boolean }) {
  const color = useColors();
  const { radius } = useTheme();
  const shown = Math.min(max, people.length);
  const more = people.length - shown;
  const names = namesOf(people, shown);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={names} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
      <View style={{ flexDirection: 'row' }}>
        {people.slice(0, shown).map((p, i) => (
          <View key={p.name} style={{ marginLeft: i === 0 ? 0 : -space.sm }}><Avatar name={p.name} area={p.area} size={size} ringed /></View>
        ))}
        {more > 0 ? (
          <View testID="avatar-more" style={{ marginLeft: -space.sm, minWidth: size, minHeight: size, paddingHorizontal: space.xs, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
            backgroundColor: color.fill, borderWidth: 2, borderColor: color.surface }}>
            <Text variant="caption" weight="700">{`+${more}`}</Text>
          </View>
        ) : null}
      </View>
      {named ? <Text variant="secondary" tone="muted" style={{ flex: 1 }}>{names}</Text> : null}
    </View>
  );
}
