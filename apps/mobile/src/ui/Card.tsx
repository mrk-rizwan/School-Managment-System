import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge } from './Badge';
import { cardRadius, colors, fontSize, space, type Tone } from './theme';

type Props = {
  title?: string;
  /** Right of the title: "Overdue", say. */
  badge?: { label: string; tone: Tone };
  children: ReactNode;
  /** Rows reach the card's edges (a list of ListRows); padded content otherwise. */
  flush?: boolean;
  testID?: string;
};

/** The white card on the grey canvas (parent-app.png): 16 radius, a 1-dp border, a faint shadow. */
export function Card({ title, badge, children, flush = false, testID }: Props) {
  return (
    <View style={[styles.card, flush && styles.flush]} testID={testID}>
      {title !== undefined || badge ? (
        <View style={[styles.header, flush && styles.flushHeader]}>
          {title !== undefined ? (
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
  card: {
    backgroundColor: colors.card,
    borderRadius: cardRadius,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: space.md,
    shadowColor: '#000000',
    shadowOpacity: 0.04,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  flush: { paddingVertical: space.xs, paddingHorizontal: space.lg, gap: 0 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  flushHeader: { paddingTop: space.md, paddingBottom: space.xs },
  title: { fontSize: fontSize.body, fontWeight: '600', color: colors.foreground, flexShrink: 1 },
});
