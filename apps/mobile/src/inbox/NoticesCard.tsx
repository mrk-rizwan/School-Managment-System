import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { useCachedQuery } from '../db/use-cached-query';
import { Button } from '../ui/Button';
import { ListRow } from '../ui/ListRow';
import { Sheet } from '../ui/Sheet';
import { colors, fontSize } from '../ui/theme';
import { inboxPage } from './InboxScreen';
import { sentLabel } from './inbox-model';

// Home's "Notices" card (asms-polaris-ui mobile-app.md: notices on every role's Home): the newest
// few messages from the school, from the Inbox tab's own cached request (its first page, all
// categories), so Home adds no request. Titles only: the "via <child>" chips stay in the Inbox.

export const NOTICES_SHOWN = 3;

export function NoticesCard() {
  const router = useRouter();
  const source = inboxPage('all', 1);
  const inbox = useCachedQuery(source.key, source.path, source.params, source.fetch);
  const items = inbox.data?.body.data.slice(0, NOTICES_SHOWN);
  return (
    <Sheet title="Notices" testID="home.notices">
      {items === undefined ? (
        <Text style={styles.caption}>
          {inbox.isError ? 'Messages are not on this phone yet.' : 'Loading…'}
        </Text>
      ) : items.length === 0 ? (
        <Text style={styles.caption} testID="home.notices.none">
          Nothing from the school yet.
        </Text>
      ) : (
        <>
          {items.map((item) => (
            <ListRow
              key={item.id}
              title={item.priority === 'urgent' ? `Urgent: ${item.title}` : item.title}
              value={sentLabel(item.sentAt)}
              onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: item.id } })}
              testID={`home.notices.${item.id}`}
            />
          ))}
          <Button
            label="All messages"
            variant="secondary"
            onPress={() => router.push('/inbox')}
            testID="home.notices.all"
          />
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  caption: { fontSize: fontSize.small, color: colors.mutedForeground, paddingVertical: 8 },
});
