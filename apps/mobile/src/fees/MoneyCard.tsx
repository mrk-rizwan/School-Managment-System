import { formatRupees, todayInSchool } from '@asms/shared';
import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text } from 'react-native';
import { api, unwrap } from '../api/client';
import { queryKeys } from '../api/query-keys';
import { useOnline } from '../net/connectivity';
import { ListRow } from '../ui/ListRow';
import { Sheet } from '../ui/Sheet';
import { colors, fontSize } from '../ui/theme';

// Home's "Money" card for finance-report holders (asms-polaris-ui mobile-app.md: the principal's
// "Money", the office's "Fees today"): the fees received today and the cash still with its
// collectors. Two of the web's finance reports, online only like Approvals: no money figure is
// cached on the phone. The month's outstanding stays on the web, where the year is chosen.

/** Cash received today that no handover has taken yet. */
export const withCollectors = (rows: readonly { amount: number }[]): number =>
  rows.reduce((sum, row) => sum + row.amount, 0);

export function MoneyCard() {
  const online = useOnline();
  const today = todayInSchool();
  const collected = useQuery({
    queryKey: queryKeys.moneyCollected(today),
    queryFn: () =>
      unwrap(
        api.GET('/api/v1/finance-reports/collections', {
          params: { query: { receivedFrom: today, receivedTo: today, groupBy: 'method', basis: 'received' } },
        }),
      ),
    enabled: online,
  });
  const cash = useQuery({
    queryKey: queryKeys.moneyCash(today),
    queryFn: () => unwrap(api.GET('/api/v1/finance-reports/daily-cash', { params: { query: { date: today } } })),
    enabled: online,
  });
  return (
    <Sheet title="Money" testID="home.money">
      {!online ? (
        <Text style={styles.caption}>Money figures need a connection.</Text>
      ) : collected.data === undefined ? (
        <Text style={styles.caption}>
          {collected.isError ? 'Money figures could not be read.' : 'Loading…'}
        </Text>
      ) : (
        <>
          <ListRow
            title="Collected today"
            detail={`${collected.data.count} ${collected.data.count === 1 ? 'receipt' : 'receipts'}`}
            value={formatRupees(collected.data.total)}
            testID="home.money.collected"
          />
          {cash.data ? (
            <ListRow
              title="Cash with collectors"
              detail="Not yet handed over"
              value={formatRupees(withCollectors(cash.data.withCollectors))}
              testID="home.money.withCollectors"
            />
          ) : null}
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  caption: { fontSize: fontSize.small, color: colors.mutedForeground, paddingVertical: 8 },
});
