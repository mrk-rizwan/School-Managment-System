import { Tabs } from 'expo-router';
import { TAB_TITLES, useShellTabs } from '../../auth/shell';
import { TabIcon } from '../../ui/TabIcon';
import { colors, fontSize, TAP_TARGET } from '../../ui/theme';

// The role-aware shell (R156, slice-15 §5): composeTabs(me) intersected with the screens this
// build has, five slots at most. Routes in this folder that are not in the bar are hidden.

/** The tab routes that exist in this folder: the screen registry plus "more" (a test holds it so). */
const ROUTES = [
  'home',
  'approvals',
  'classes',
  'marks',
  'today',
  'announce',
  'children',
  'student',
  'inbox',
  'calendar',
  'account',
  'more',
] as const;

export default function TabsLayout() {
  const layout = useShellTabs();
  const inBar = new Set<string>(layout.bar);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarLabelStyle: { fontSize: fontSize.small, fontWeight: '600' },
        tabBarStyle: {
          minHeight: TAP_TARGET + 16,
          borderTopColor: colors.border,
          backgroundColor: colors.background,
        },
        animation: 'none',
      }}
    >
      {ROUTES.map((route) => (
        <Tabs.Screen
          key={route}
          name={route}
          options={{
            title: TAB_TITLES[route],
            href: inBar.has(route) ? undefined : null,
            tabBarButtonTestID: `tabs.${route}`,
            tabBarIcon: ({ color, focused }) => <TabIcon tab={route} color={color} focused={focused} />,
          }}
        />
      ))}
    </Tabs>
  );
}
