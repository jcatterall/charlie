import { View } from 'react-native';

import { space, useColors, useOptionalArea, useTheme, type Area } from '../theme';
import { Text } from './primitives';

/** The first letters of a name's first two words, in capitals: "Ada Okoro" is "AO", "Ben" is "B". */
export function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => [...word][0]?.toUpperCase() ?? '').join('');
}

/**
 * A person, as their initials on a round patch, read aloud as their name. It is a signpost, not a portrait: put the name in
 * words wherever the person matters ("by Ada"), because initials alone are a code. With `area` the patch takes that area's
 * block. The patch grows with the phone's text size rather than cutting its letters.
 */
export function Avatar({ name, area, size = 40, ringed }: {
  name: string; area?: Area; size?: number;
  /** A ring in the surface colour, for avatars that overlap. */
  ringed?: boolean;
}) {
  const color = useColors();
  const { radius } = useTheme();
  const look = useOptionalArea(area);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={name} testID={`avatar-${name}`}
      style={{ minWidth: size, minHeight: size, paddingHorizontal: space.xs, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
        backgroundColor: look ? look.block : color.fill, borderWidth: ringed ? 2 : 0, borderColor: color.surface }}>
      <Text variant={size < 36 ? 'caption' : 'section'} weight="700">{initials(name)}</Text>
    </View>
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
