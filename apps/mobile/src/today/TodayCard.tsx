import { todayInSchool } from '@asms/shared';
import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import type { DailySummaryDto } from '../api/contracts';
import { useCachedQuery } from '../db/use-cached-query';
import { ListRow } from '../ui/ListRow';
import { Sheet } from '../ui/Sheet';
import { AsOf } from '../ui/states';
import { colors, fontSize } from '../ui/theme';
import { summaryRead, unrecordedRead } from './TodayScreen';
import { notTeachingDay } from './today-model';

// Home's "Today" card for whoever has the Today tab (asms-polaris-ui mobile-app.md): how many of
// today's registers are still not recorded, and the children marked in school so far. Both are
// the Today tab's own cached reads. The count of missing registers comes from the unrecorded read,
// never from the summary: a section has no summary row until its first mark, so summing the
// summary would call a school with three registers done out of twenty "3 of 3".

/** Marked in school so far: present plus late (whether late counts as present is the school's setting). */
export function inSchool(rows: readonly DailySummaryDto[]): number {
  return rows.reduce((sum, r) => sum + r.present + r.late, 0);
}

export function TodayCard() {
  const router = useRouter();
  const today = todayInSchool();
  const unrecordedQuery = unrecordedRead(today, 1);
  const unrecorded = useCachedQuery(
    unrecordedQuery.key,
    unrecordedQuery.path,
    unrecordedQuery.params,
    unrecordedQuery.fetch,
    { staleTime: 0 },
  );
  const read = summaryRead(today, 1);
  const summary = useCachedQuery(read.key, read.path, read.params, read.fetch);
  const missing = unrecorded.data?.body.total;
  const rows = summary.data?.body.data ?? [];
  // The whole school is on one page of the summary, so the sum covers every section that marked.
  const complete = summary.data !== undefined && summary.data.body.total <= rows.length;
  const open = () => router.push('/today');
  return (
    <Sheet title="Today" testID="home.today">
      {missing === undefined ? (
        <Text style={styles.caption}>
          {unrecorded.isError ? "Today's registers are not on this phone yet." : 'Loading…'}
        </Text>
      ) : rows.length > 0 && notTeachingDay(rows) ? (
        <ListRow title="Not a teaching day" onPress={open} testID="home.today.open" />
      ) : (
        <>
          <ListRow
            title={missing === 0 ? 'Every register is recorded' : 'Registers not recorded'}
            value={missing === 0 ? null : String(missing)}
            onPress={open}
            testID="home.today.registers"
          />
          {complete && rows.length > 0 ? (
            <ListRow
              title="Marked in school so far"
              value={String(inSchool(rows))}
              onPress={open}
              testID="home.today.inSchool"
            />
          ) : null}
          {unrecorded.data ? (
            <AsOf serverTime={unrecorded.data.serverTime} isDevice={unrecorded.data.serverTimeIsDevice} />
          ) : null}
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  caption: { fontSize: fontSize.small, color: colors.mutedForeground, paddingVertical: 8 },
});
