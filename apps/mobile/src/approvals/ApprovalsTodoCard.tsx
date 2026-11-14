import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import type { ApprovalsDto } from '../api/contracts';
import { queryKeys } from '../api/query-keys';
import { useOnline } from '../net/connectivity';
import { ListRow } from '../ui/ListRow';
import { Sheet } from '../ui/Sheet';
import { colors, fontSize } from '../ui/theme';
import { fetchApprovals } from './approvals';

// Home's "To do" card for whoever has the Approvals tab (asms-polaris-ui mobile-app.md, the
// principal's Home): each queue that has something waiting, with its count; a tap opens
// Approvals. The same read as the tab (its key), online only like the tab: nothing is cached.

const QUEUES: { key: keyof ApprovalsDto; title: string }[] = [
  { key: 'claims', title: 'Deposit slips' },
  { key: 'handovers', title: 'Cash handovers' },
  { key: 'expenses', title: 'Expenses' },
  { key: 'results', title: 'Result sheets' },
  { key: 'documents', title: 'Documents' },
  { key: 'disputes', title: 'Attendance disputes' },
  { key: 'leave', title: 'Staff leave' },
];

/** The queues with something waiting, in the Approvals tab's order. */
export function waitingQueues(data: ApprovalsDto): { title: string; count: number }[] {
  return QUEUES.flatMap(({ key, title }) => {
    const count = data[key]?.count ?? 0;
    return count > 0 ? [{ title, count }] : [];
  });
}

export function ApprovalsTodoCard() {
  const router = useRouter();
  const online = useOnline();
  const approvals = useQuery({ queryKey: queryKeys.approvals, queryFn: fetchApprovals, enabled: online });
  const waiting = approvals.data ? waitingQueues(approvals.data) : null;
  const total = waiting?.reduce((sum, q) => sum + q.count, 0) ?? 0;
  return (
    <Sheet
      title="To do"
      badge={total > 0 ? { label: `${total} waiting`, tone: 'warning' } : undefined}
      testID="home.todo"
    >
      {!online ? (
        <Text style={styles.caption}>Approvals need a connection.</Text>
      ) : waiting === null ? (
        <Text style={styles.caption}>{approvals.isError ? 'Approvals could not be read.' : 'Loading…'}</Text>
      ) : waiting.length === 0 ? (
        <Text style={styles.caption} testID="home.todo.clear">
          All caught up.
        </Text>
      ) : (
        waiting.map((q) => (
          <ListRow
            key={q.title}
            title={q.title}
            value={String(q.count)}
            onPress={() => router.push('/approvals')}
            testID={`home.todo.${q.title}`}
          />
        ))
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  caption: { fontSize: fontSize.small, color: colors.mutedForeground, paddingVertical: 8 },
});
