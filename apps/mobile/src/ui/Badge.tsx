import { StyleSheet, Text } from 'react-native';
import { fontSize, space, tones, type Tone } from './theme';

type Props = { label: string; tone?: Tone; testID?: string };

/** A Polaris badge: a light pill with dark text. The word always carries the meaning. */
export function Badge({ label, tone = 'neutral', testID }: Props) {
  return (
    <Text
      style={[styles.badge, { backgroundColor: tones[tone].background, color: tones[tone].foreground }]}
      testID={testID}
    >
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    fontSize: fontSize.caption,
    fontWeight: '600',
    borderRadius: 999,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
  },
});
