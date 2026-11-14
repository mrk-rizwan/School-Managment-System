import type { ColorValue } from 'react-native';
import CalendarCheck from 'lucide-react-native/icons/calendar-check';
import Calendar from 'lucide-react-native/icons/calendar';
import CircleUser from 'lucide-react-native/icons/circle-user';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import House from 'lucide-react-native/icons/house';
import Inbox from 'lucide-react-native/icons/inbox';
import Megaphone from 'lucide-react-native/icons/megaphone';
import Menu from 'lucide-react-native/icons/menu';
import PencilLine from 'lucide-react-native/icons/pencil-line';
import School from 'lucide-react-native/icons/school';
import Users from 'lucide-react-native/icons/users';
import type { TabId } from '../auth/tabs';

// The bottom bar's icons (owner-approved: icon plus label, lucide at 24). One icon per tab id;
// each is imported by its own path so the bundle carries only these.

const ICONS = {
  home: House,
  approvals: ClipboardCheck,
  classes: School,
  marks: PencilLine,
  today: CalendarCheck,
  announce: Megaphone,
  children: Users,
  student: GraduationCap,
  inbox: Inbox,
  calendar: Calendar,
  account: CircleUser,
  more: Menu,
} as const satisfies Record<TabId | 'more', unknown>;

/** The tab's icon: heavier strokes when focused, so the active tab is not shown by colour alone. */
export function TabIcon({ tab, color, focused }: { tab: TabId | 'more'; color: ColorValue; focused: boolean }) {
  const Icon = ICONS[tab];
  return <Icon size={24} color={color} strokeWidth={focused ? 2.5 : 1.75} />;
}
