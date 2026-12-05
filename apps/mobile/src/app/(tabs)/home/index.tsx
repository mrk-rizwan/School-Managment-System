import { Capability } from '@asms/shared';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { holds } from '../../../auth/capabilities';
import { useSession } from '../../../auth/session';
import { composeTabs } from '../../../auth/tabs';
import { ApprovalsTodoCard } from '../../../approvals/ApprovalsTodoCard';
import { ComingUpCard } from '../../../events/ComingUpCard';
import { ExpensesCard } from '../../../expenses/ExpensesCard';
import { MoneyCard } from '../../../fees/MoneyCard';
import { NoticesCard } from '../../../inbox/NoticesCard';
import { MyAttendanceCard } from '../../../family/MyAttendance';
import { initials, ParentHome, StudentHomeCard } from '../../../family/ParentHome';
import { MyLeaveCard } from '../../../leave/MyLeave';
import { MyPayslipsCard } from '../../../payslips/MyPayslips';
import { MyRoutesCard } from '../../../transport/TransportScreens';
import { useOnline } from '../../../net/connectivity';
import { Banner } from '../../../ui/Banner';
import { Screen } from '../../../ui/Screen';
import { AsOf, LoadingState, OfflineNotice } from '../../../ui/states';
import { SyncChip } from '../../../ui/SyncChip';
import { TodayCard } from '../../../today/TodayCard';
import { YourDayCard } from '../../../timetable/YourDayCard';
import { colors, fontSize, space } from '../../../ui/theme';

// Home (slice-15 §14 task 15.2): who is signed in, at which school, as of when. Slice 16 adds
// the staff card "My attendance" (§6); the role tabs carry their own screens.
export default function HomeScreen() {
  const router = useRouter();
  const session = useSession();
  const online = useOnline();
  const me = session.me;
  if (me === null) return <LoadingState />;

  const banners = (
    <View style={styles.banners}>
      {!online || session.meStale ? (
        <OfflineNotice serverTime={me.serverTime} isDevice={me.serverTimeIsDevice} />
      ) : null}
      {session.discardedNotice !== null ? (
        <Banner
          testID="home.discarded"
          tone="warning"
          text={session.discardedNotice}
          onDismiss={session.dismissDiscardedNotice}
        />
      ) : null}
      {me.body.passwordIsDefault && !session.bannerDismissed ? (
        <Banner
          testID="home.defaultPassword"
          tone="warning"
          text="You are using the default password. Change it."
          actionLabel="Change password"
          onAction={() => router.push('/account/change-password')}
          onDismiss={session.dismissBanner}
        />
      ) : null}
    </View>
  );

  const children = me.body.capacities.includes('guardian') ? me.body.children : [];
  const student = me.body.capacities.includes('student');
  const staff = me.body.capacities.includes('staff');
  const tabs = composeTabs(me.body);
  // The app header (parent-app.png): the school's initials, its name, and who is signed in.
  const header = (
    <View style={styles.header}>
      <View style={styles.tile}>
        <Text style={styles.tileText}>{initials(me.body.school.name)}</Text>
      </View>
      <View style={styles.who}>
        <Text accessibilityRole="header" style={styles.school} numberOfLines={1} testID="home.schoolName">
          {me.body.school.name}
        </Text>
        <Text style={styles.name} numberOfLines={1} testID="home.fullName">
          {me.body.fullName}
          {children.length > 0 ? ` · parent of ${children.length}` : ''}
        </Text>
      </View>
    </View>
  );

  return (
    <Screen
      // A child's name shows on a guardian's or a student's Home (FLAG_SECURE).
      secure={children.length > 0 || student}
      header={header}
      accessory={<SyncChip />}
      banner={banners}
      testID="home.screen"
    >
      <AsOf serverTime={me.serverTime} isDevice={me.serverTimeIsDevice} />
      {/* The principal's and the office's day first (asms-polaris-ui mobile-app.md). */}
      {tabs.includes('approvals') ? <ApprovalsTodoCard /> : null}
      {tabs.includes('today') ? <TodayCard /> : null}
      {staff && holds(me.body, Capability.FINANCE_REPORT_VIEW) ? <MoneyCard /> : null}
      {staff && tabs.includes('approvals') ? <ComingUpCard /> : null}
      {tabs.includes('classes') ? <YourDayCard /> : null}
      {student ? <StudentHomeCard /> : null}
      {children.length > 0 ? <ParentHome linked={children} /> : null}
      <NoticesCard />
      {staff ? <MyAttendanceCard /> : null}
      {staff ? <MyLeaveCard /> : null}
      {staff ? <MyPayslipsCard /> : null}
      {/* Phase 5 slice 41: only for a staff member some vehicle names as its driver. */}
      {staff ? <MyRoutesCard /> : null}
      <ExpensesCard />
    </Screen>
  );
}

const styles = StyleSheet.create({
  banners: { gap: space.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, flexShrink: 1 },
  tile: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileText: { fontSize: fontSize.small, fontWeight: '700', color: colors.primaryForeground },
  who: { flexShrink: 1, gap: 2 },
  school: { fontSize: fontSize.body, fontWeight: '600', color: colors.foreground },
  name: { fontSize: fontSize.small, color: colors.mutedForeground },
});
