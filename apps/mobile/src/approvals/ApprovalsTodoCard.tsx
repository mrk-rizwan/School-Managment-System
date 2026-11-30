import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import type { ApprovalsDto } from '../api/contracts';
import { queryKeys } from '../api/query-keys';
import { useOnline } from '../net/connectivity';
import { ListRow } from '../ui/ListRow';
import { Sheet } from '../ui/Sheet';
import { colors, fontSize } from '../ui/theme';
import { APPROVAL_QUEUES, fetchApprovals } from './approvals';

// Home's "To do" card for whoever has the Approvals tab (asms-polaris-ui mobile-app.md, the
// principal's Home): each queue that has something waiting, with its count; a tap opens
// Approvals. The same read as the tab (its key), online only like the tab: nothing is cached.

/** Queues /me/approvals sends that the phone does not decide: counted here, decided on the web. */
const WEB_QUEUES = [
  { key: 'concessions', title: 'Concessions' },
  { key: 'corrections', title: 'Mark corrections' },
] as const satisfies readonly { key: keyof ApprovalsDto; title: string }[];

export type Waiting = { title: string; count: number; web: boolean };

/** The queues with something waiting: the Approvals tab's, in its order, then the web-only ones. */
export function waitingQueues(data: ApprovalsDto): Waiting[] {
  const of = (web: boolean) => ({ key, title }: { key: keyof ApprovalsDto; title: string }) => {
    const count = data[key]?.count ?? 0;
    return count > 0 ? [{ title, count, web }] : [];
  };
  return [...APPROVAL_QUEUES.flatMap(of(false)), ...WEB_QUEUES.flatMap(of(true))];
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
            detail={q.web ? 'Decide on the web console' : null}
            value={String(q.count)}
            onPress={q.web ? undefined : () => router.push('/approvals')}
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
