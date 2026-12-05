import { EVENT_TYPE_LABELS, todayInSchool } from '@asms/shared';
import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text } from 'react-native';
import { api, unwrap } from '../api/client';
import { queryKeys } from '../api/query-keys';
import { useOnline } from '../net/connectivity';
import { ListRow } from '../ui/ListRow';
import { Sheet } from '../ui/Sheet';
import { colors, fontSize } from '../ui/theme';
import { eventWhen } from './events';

// Home's "Coming up" card for the principal (asms-polaris-ui mobile-app.md): the school's next
// published events, from today. Online only, like the Events screen. Names no child: not secure.
// Read-only: an event is planned and changed on the web.

export const COMING_UP_LIMIT = 3;

export function ComingUpCard() {
  const online = useOnline();
  const today = todayInSchool();
  const events = useQuery({
    queryKey: queryKeys.comingUp(today),
    queryFn: () =>
      unwrap(
        api.GET('/api/v1/events', {
          params: { query: { startsFrom: today, status: 'published', sort: 'startsAt', limit: COMING_UP_LIMIT, page: 1 } },
        }),
      ),
    enabled: online,
  });
  return (
    <Sheet title="Coming up" testID="home.comingUp">
      {!online ? (
        <Text style={styles.caption}>Events need a connection.</Text>
      ) : events.data === undefined ? (
        <Text style={styles.caption}>{events.isError ? 'Events could not be read.' : 'Loading…'}</Text>
      ) : events.data.data.length === 0 ? (
        <Text style={styles.caption} testID="home.comingUp.none">
          Nothing planned.
        </Text>
      ) : (
        events.data.data.map((e) => (
          <ListRow
            key={e.id}
            title={e.title}
            detail={`${EVENT_TYPE_LABELS[e.type]} · ${eventWhen(e)}`}
            testID={`home.comingUp.${e.id}`}
          />
        ))
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  caption: { fontSize: fontSize.small, color: colors.mutedForeground, paddingVertical: 8 },
});
