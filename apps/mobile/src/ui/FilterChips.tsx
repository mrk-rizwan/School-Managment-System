import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, fontSize, radius, space, TAP_TARGET } from './theme';

export type Chip<K extends string> = { key: K; label: string };

type Props<K extends string> = {
  chips: readonly Chip<K>[];
  selected: K;
  onSelect: (key: K) => void;
  testID?: string;
};

/**
 * The filter-chip row (parent-app.png): white chips with a 1-dp border, the chosen one dark.
 * One line that scrolls sideways; each chip is a full 48-dp tap target, its state announced.
 */
export function FilterChips<K extends string>({ chips, selected, onSelect, testID }: Props<K>) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} testID={testID}>
      {chips.map((chip) => {
        const on = chip.key === selected;
        return (
          <Pressable
            key={chip.key}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(chip.key)}
            style={styles.target}
            testID={testID ? `${testID}.${chip.key}` : undefined}
          >
            <Text style={[styles.chip, on && styles.on]}>{chip.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: space.sm },
  target: { minHeight: TAP_TARGET, justifyContent: 'center' },
  chip: {
    overflow: 'hidden',
    fontSize: fontSize.small,
    fontWeight: '600',
    color: colors.foreground,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  on: { color: colors.primaryForeground, backgroundColor: colors.primary, borderColor: colors.primary },
});
