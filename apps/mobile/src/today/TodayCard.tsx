import { todayInSchool } from '@asms/shared';
import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import type { DailySummaryDto } from '../api/contracts';
import { useCachedQuery } from '../db/use-cached-query';
import { ListRow } from '../ui/ListRow';
import { Sheet } from '../ui/Sheet';
import { AsOf } from '../ui/states';
import { colors, fontSize } from '../ui/theme';
import { summaryRead } from './TodayScreen';
import { notTeachingDay } from './today-model';

// Home's "Today" card for whoever has the Today tab (asms-polaris-ui mobile-app.md): registers
// recorded and children in school, from the first page of the day's summary —
// the Today tab's own cached read. A school with more sections than one page says so rather
// than show a partial count.

export type DayTotals = { inSchool: number; roster: number; recorded: number; expected: number };

/** In school: present plus late arrivals (whether late counts as present is the school's setting). */
export function dayTotals(rows: readonly DailySummaryDto[]): DayTotals {
  return rows.reduce<DayTotals>(
    (t, r) => ({
      inSchool: t.inSchool + r.present + r.late,
      roster: t.roster + r.rosterCount,
      recorded: t.recorded + r.registersRecorded,
      expected: t.expected + r.registersExpected,
    }),
    { inSchool: 0, roster: 0, recorded: 0, expected: 0 },
  );
}

export function TodayCard() {
  const router = useRouter();
  const read = summaryRead(todayInSchool(), 1);
  const summary = useCachedQuery(read.key, read.path, read.params, read.fetch);
  const page = summary.data?.body;
  const open = () => router.push('/today');
  const totals = dayTotals(page?.data ?? []);
  return (
    <Sheet title="Today" testID="home.today">
      {page === undefined ? (
        <Text style={styles.caption}>
          {summary.isError ? "Today's figures are not on this phone yet." : 'Loading…'}
        </Text>
      ) : notTeachingDay(page.data) ? (
        <ListRow title="Not a teaching day" onPress={open} testID="home.today.open" />
      ) : page.total > page.data.length ? (
        <ListRow title="Registers and attendance" detail="Open Today for every section" onPress={open} testID="home.today.open" />
      ) : (
        <>
          <ListRow
            title="Registers recorded"
            value={`${totals.recorded} of ${totals.expected}`}
            onPress={open}
            testID="home.today.registers"
          />
          <ListRow
            title="Children in school"
            value={`${totals.inSchool} of ${totals.roster}`}
            onPress={open}
            testID="home.today.inSchool"
          />
          {summary.data ? <AsOf serverTime={summary.data.serverTime} isDevice={summary.data.serverTimeIsDevice} /> : null}
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  caption: { fontSize: fontSize.small, color: colors.mutedForeground, paddingVertical: 8 },
});
