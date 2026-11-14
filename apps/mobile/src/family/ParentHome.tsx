import { formatRupees, todayInSchool } from '@asms/shared';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import type { MyChildDto, MyDuesDto, StudentAttendanceDto } from '../api/contracts';
import { sectionTitle } from '../classes/my-classes';
import { useCachedQuery } from '../db/use-cached-query';
import { duesRead } from '../fees/fees';
import { monthToDate } from '../platform/dates';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Sheet } from '../ui/Sheet';
import { colors, fontSize, space, tones, type Tone } from '../ui/theme';
import { familyRead } from './source';
import { todayLine } from './ChildrenScreen';

// The parent's Home (asms-polaris-ui mobile-app.md, mockups/parent-app.png): a card per linked
// child — today's attendance, this month and the fees owed, with the way to pay. Each figure is
// the cached read the child's own screens use (the same keys), so Home adds no new request and
// shows the last copy offline. Names: Home is a secure screen for a guardian.

const TODAY_TONE: Record<string, Tone> = {
  present: 'success',
  absent: 'critical',
  late: 'warning',
  on_leave: 'neutral',
  partial: 'warning',
};

/** Overdue: an open charge whose due date has passed. */
export function isOverdue(dues: MyDuesDto, today: string): boolean {
  return dues.charges.some((c) => c.status === 'open' && c.outstanding > 0 && c.dueOn < today);
}

export function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : '')).toUpperCase();
}

function ChildHomeCard({ child }: { child: MyChildDto }) {
  const router = useRouter();
  const today = todayInSchool();
  const attendance = familyRead({ kind: 'child', studentId: child.studentId }, 'attendance', monthToDate(today));
  const attendanceQuery = useCachedQuery<StudentAttendanceDto>(
    attendance.key,
    attendance.path,
    attendance.params,
    attendance.fetch,
  );
  const dues = duesRead(child.studentId);
  const duesQuery = useCachedQuery(dues.key, dues.path, dues.params, dues.fetch);
  const month = attendanceQuery.data?.body;
  const owed = duesQuery.data?.body;
  const day = month?.days.find((d) => d.date === today);
  const status = day?.teachingDay ? (day.status ?? null) : null;
  const go = (screen: 'attendance' | 'fees') =>
    router.push({ pathname: `/children/[studentId]/${screen}`, params: { studentId: child.studentId } });

  return (
    <Sheet testID={`home.child.${child.studentId}`}>
      <View style={styles.child}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(child.fullName)}</Text>
        </View>
        <View style={styles.childText}>
          <Text style={styles.name}>{child.fullName}</Text>
          <Text style={styles.caption}>
            {child.current ? sectionTitle(child.current.className, child.current.sectionName) : 'No current class'}
          </Text>
        </View>
        {owed && isOverdue(owed, today) ? <Badge label="Overdue" tone="critical" testID={`home.child.${child.studentId}.overdue`} /> : null}
      </View>
      {month ? (
        <View style={styles.badges}>
          <Badge
            label={todayLine(month, today)}
            tone={status ? (TODAY_TONE[status] ?? 'neutral') : 'neutral'}
            testID={`home.child.${child.studentId}.today`}
          />
        </View>
      ) : null}
      <View style={styles.facts}>
        <View style={styles.fact}>
          <Text style={styles.caption}>This month</Text>
          <Text style={styles.factValue}>
            {month === undefined ? '—' : month.percentage === null ? 'No days yet' : `${month.percentage}%`}
          </Text>
        </View>
        <View style={[styles.fact, styles.factDivided]}>
          <Text style={styles.caption}>Fees owed</Text>
          <Text style={styles.factValue} testID={`home.child.${child.studentId}.owed`}>
            {owed === undefined ? '—' : formatRupees(owed.outstanding)}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button
            label="Attendance"
            variant="secondary"
            onPress={() => go('attendance')}
            testID={`home.child.${child.studentId}.attendance`}
          />
        </View>
        <View style={styles.action}>
          <Button
            label="Fees"
            variant={owed && owed.outstanding > 0 ? 'primary' : 'secondary'}
            onPress={() => go('fees')}
            testID={`home.child.${child.studentId}.fees`}
          />
        </View>
      </View>
    </Sheet>
  );
}

export function ParentHome({ linked }: { linked: readonly MyChildDto[] }) {
  return (
    <>
      {linked.map((child) => (
        <ChildHomeCard key={child.studentId} child={child} />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  child: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.sm },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tones.info.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: fontSize.small, fontWeight: '600', color: tones.info.foreground },
  childText: { flex: 1, gap: 2 },
  name: { fontSize: fontSize.body, fontWeight: '600', color: colors.foreground },
  caption: { fontSize: fontSize.small, color: colors.mutedForeground },
  badges: { flexDirection: 'row', gap: space.sm, paddingTop: space.md },
  facts: {
    flexDirection: 'row',
    marginTop: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: space.sm,
  },
  fact: { flex: 1, gap: 2 },
  factDivided: { borderLeftWidth: 1, borderLeftColor: colors.border, paddingLeft: space.md },
  factValue: { fontSize: fontSize.body, fontWeight: '600', color: colors.foreground },
  actions: { flexDirection: 'row', gap: space.sm, paddingVertical: space.md },
  action: { flex: 1 },
});
