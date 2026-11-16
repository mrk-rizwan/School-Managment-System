import { todayInSchool } from '@asms/shared';
import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import type { MyStaffTimetableDto } from '../api/contracts';
import { sectionTitle } from '../classes/my-classes';
import { useOnline } from '../net/connectivity';
import { ListRow } from '../ui/ListRow';
import { Sheet } from '../ui/Sheet';
import { colors, fontSize } from '../ui/theme';
import { staffPeriodValue, useOpenRegister, useStaffWeek } from './TimetableScreens';

// Home's "Your day" card for a teacher with assignments (asms-polaris-ui mobile-app.md): today's
// timetabled periods — class, subject and room — each opening its register, from the teacher's
// week (the Timetable screen's own read, online only). Periods carry no clock time in the API.

/** Today's periods in order; null when today is not in the week read. */
export function todaysPeriods(week: MyStaffTimetableDto, today: string) {
  const day = week.days.find((d) => d.date === today);
  if (day === undefined) return null;
  return { teachingDay: day.teachingDay, periods: [...day.periods].sort((a, b) => a.period - b.period) };
}

export function YourDayCard() {
  const router = useRouter();
  const online = useOnline();
  const today = todayInSchool();
  const week = useStaffWeek(today);
  const { canMark, openRegister } = useOpenRegister();
  const day = week.data ? todaysPeriods(week.data, today) : null;
  return (
    <Sheet title="Your day" testID="home.yourDay">
      {!online ? (
        <Text style={styles.caption}>The timetable needs a connection.</Text>
      ) : week.data === undefined ? (
        <Text style={styles.caption}>{week.isError ? 'The timetable could not be read.' : 'Loading…'}</Text>
      ) : day === null || !day.teachingDay ? (
        <Text style={styles.caption} testID="home.yourDay.none">
          Not a teaching day.
        </Text>
      ) : day.periods.length === 0 ? (
        <Text style={styles.caption} testID="home.yourDay.none">
          No periods today.
        </Text>
      ) : (
        day.periods.map((p) => (
          <ListRow
            key={`${p.period}.${p.sectionId}.${p.kind}`}
            title={`Period ${p.period} · ${sectionTitle(p.className, p.sectionName)}`}
            detail={[p.subjectName, p.room === null ? null : `Room ${p.room}`].filter(Boolean).join(' · ') || null}
            value={staffPeriodValue(p)}
            onPress={canMark && p.substitutedByName === null ? () => openRegister(today, p) : undefined}
            testID={`home.yourDay.${p.period}.${p.sectionId}`}
          />
        ))
      )}
      <ListRow title="Full timetable" onPress={() => router.push('/classes/timetable')} testID="home.yourDay.week" />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  caption: { fontSize: fontSize.small, color: colors.mutedForeground, paddingVertical: 8 },
});
