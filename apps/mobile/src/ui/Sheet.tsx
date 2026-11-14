import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge } from './Badge';
import { cardRadius, colors, fontSize, space, type Tone } from './theme';

/**
 * The card: a titled group of rows on the grey canvas (parent-app.png) — white, 16 radius, a
 * 1-dp border and a faint shadow; account actions, a lane in the sync sheet, a Home card.
 */
export function Sheet({
  title,
  badge,
  children,
  testID,
}: {
  title?: string;
  /** Right of the title: "Overdue", say. */
  badge?: { label: string; tone: Tone };
  children: ReactNode;
  testID?: string;
}) {
  return (
    <View style={styles.sheet} testID={testID}>
      {title || badge ? (
        <View style={styles.header}>
          {title ? (
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
          ) : (
            <View />
          )}
          {badge ? <Badge label={badge.label} tone={badge.tone} /> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: cardRadius,
    backgroundColor: colors.card,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    shadowColor: '#000000',
    shadowOpacity: 0.04,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingTop: space.sm,
    paddingBottom: space.xs,
  },
  title: { fontSize: fontSize.body, fontWeight: '600', color: colors.foreground, flexShrink: 1 },
});
