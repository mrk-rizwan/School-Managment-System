import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { EventDto, InboxItemDto } from '../api/contracts';
import { queryClient } from '../api/query-client';
import { ComingUpCard } from '../events/ComingUpCard';
import { MoneyCard, withCollectors } from '../fees/MoneyCard';
import { resetDevice, type FakeRequest } from '../test/fake-api';
import { meFixture, TODAY } from '../test/fixtures';
import { eventually, renderSignedIn, setOnline } from '../test/screen';
import { NoticesCard } from './NoticesCard';

// G3, the rest of each role's Home (asms-polaris-ui mobile-app.md): Notices for everyone from the
// Inbox's own cache, Money for finance-report holders and Coming up for the principal, both
// online only.

const INBOX = 'GET /api/v1/me/inbox';
const COLLECTIONS = 'GET /api/v1/finance-reports/collections';
const DAILY_CASH = 'GET /api/v1/finance-reports/daily-cash';
const EVENTS = 'GET /api/v1/events';
const staff = meFixture({ capabilities: ['finance.report.view'] });

const item = (id: string, patch: Partial<InboxItemDto> = {}): InboxItemDto => ({
  announcementId: id,
  attachmentMime: null,
  body: 'Body',
  category: 'general',
  expiresOn: null,
  hasAttachment: false,
  id,
  kind: 'announcement',
  messageType: 'announcement_normal',
  priority: 'normal',
  sentAt: '2026-10-01T04:00:00.000Z',
  subjectId: id,
  subjectType: 'announcement',
  title: `Notice ${id}`,
  viaStudents: [{ studentId: '501', fullName: 'Ali Raza' }],
  ...patch,
});
const page = (data: unknown[]) => ({ status: 200, body: { data, page: 1, limit: 25, total: data.length } });

const event = (id: string, title: string): EventDto => ({
  id,
  academicYearId: '3',
  academicYearName: '2026–27',
  type: 'ptm',
  title,
  startsAt: '2026-11-14T05:00:00.000Z',
  endsAt: '2026-11-14T07:00:00.000Z',
  venue: 'Hall',
  details: null,
  status: 'published',
  charge: null,
  sections: [],
  duties: [],
  announcementId: null,
  cancelAnnouncementId: null,
  campaignId: null,
  campaignStatus: null,
  createdByName: 'Principal',
  createdAt: '2026-10-09T05:00:00.000Z',
  completedAt: null,
  cancelledAt: null,
  cancelReason: null,
  myDuties: [],
});

beforeEach(async () => {
  await resetDevice();
  setOnline(true);
});
afterEach(() => queryClient.clear());

test('Notices: the newest three, titles only (no "via" child), a row opens the item, a button opens the Inbox', async () => {
  await renderSignedIn(<NoticesCard />, staff, {
    [INBOX]: () => page([item('1', { priority: 'urgent' }), item('2'), item('3'), item('4')]),
  });
  await eventually(() => expect(screen.getByTestId('home.notices.1')).toHaveTextContent(/Urgent: Notice 1/));
  expect(screen.getByTestId('home.notices.3')).toBeTruthy();
  expect(screen.queryByTestId('home.notices.4')).toBeNull();
  expect(screen.getByTestId('home.notices')).not.toHaveTextContent(/via Ali/);
  fireEvent.press(screen.getByTestId('home.notices.2'));
  expect(router.push).toHaveBeenCalledWith({ pathname: '/inbox/[id]', params: { id: '2' } });
  fireEvent.press(screen.getByTestId('home.notices.all'));
  expect(router.push).toHaveBeenCalledWith('/inbox');
});

test('Notices: an empty inbox says so', async () => {
  await renderSignedIn(<NoticesCard />, staff, { [INBOX]: () => page([]) });
  expect(await screen.findByTestId('home.notices.none')).toHaveTextContent('Nothing from the school yet.');
});

test('Money: received today and the cash still with collectors, read for today', async () => {
  const seen: FakeRequest[] = [];
  await renderSignedIn(<MoneyCard />, staff, {
    [COLLECTIONS]: (request) => {
      seen.push(request);
      return { status: 200, body: { basis: 'received', rows: [], total: 17740, count: 3 } };
    },
    [DAILY_CASH]: () => ({
      status: 200,
      body: {
        date: TODAY,
        cashReceived: 12000,
        voidedBeforeHandover: 0,
        withCollectors: [
          { collectorUserId: '1', collector: 'A', amount: 5000, since: '2026-10-04T03:00:00.000Z' },
          { collectorUserId: '2', collector: 'B', amount: 2500, since: '2026-10-04T03:00:00.000Z' },
        ],
        handedOver: [],
        voidedAfterHandover: 0,
        refundsPaidCash: 0,
        cashExpenses: 0,
        shortfallWrittenOff: 0,
        salariesPaidCash: 0,
      },
    }),
  });
  await eventually(() => expect(screen.getByTestId('home.money.collected')).toHaveTextContent(/Rs 17,740.*|3 receipts/));
  expect(screen.getByTestId('home.money.collected')).toHaveTextContent(/3 receipts/);
  await eventually(() => expect(screen.getByTestId('home.money.withCollectors')).toHaveTextContent(/7,500/));
  expect(seen[0]?.query.get('receivedFrom')).toBe(seen[0]?.query.get('receivedTo'));
  expect(seen[0]?.query.get('basis')).toBe('received');
});

test('Money: offline it asks for a connection and reads nothing', async () => {
  setOnline(false);
  let reads = 0;
  await renderSignedIn(<MoneyCard />, staff, {
    [COLLECTIONS]: () => {
      reads++;
      return { status: 200, body: { basis: 'received', rows: [], total: 0, count: 0 } };
    },
  });
  expect(await screen.findByText('Money figures need a connection.')).toBeTruthy();
  expect(reads).toBe(0);
});

test('with collectors: the sum of their amounts', () => {
  expect(withCollectors([{ amount: 5000 }, { amount: 2500 }])).toBe(7500);
  expect(withCollectors([])).toBe(0);
});

test('Coming up: the next published events, soonest first; none says so', async () => {
  const seen: FakeRequest[] = [];
  await renderSignedIn(<ComingUpCard />, meFixture(), {
    [EVENTS]: (request) => {
      seen.push(request);
      return page([event('7', 'Parent-teacher meeting')]);
    },
  });
  await eventually(() => expect(screen.getByTestId('home.comingUp.7')).toHaveTextContent(/Parent-teacher meeting/));
  expect(seen[0]?.query.get('status')).toBe('published');
  expect(seen[0]?.query.get('sort')).toBe('startsAt');
  expect(seen[0]?.query.get('startsFrom')).toMatch(/^\d{4}-\d{2}-\d{2}$/);

  queryClient.clear();
  await renderSignedIn(<ComingUpCard />, meFixture(), { [EVENTS]: () => page([]) });
  expect(await screen.findByTestId('home.comingUp.none')).toHaveTextContent('Nothing planned.');
});
