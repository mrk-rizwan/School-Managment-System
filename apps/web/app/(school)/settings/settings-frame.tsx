'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PageHeader } from '@/components/app-shell';
import { NoPermissionState, StateCard } from '@/components/page-states';
import { useHoldNavigation } from '@/components/save-bar';
import { Card } from '@/components/ui/card';
import { visibleNav } from '@/lib/nav';
import { useSchoolMe } from '@/lib/school-session';
import { cn } from '@/lib/utils';
import { SCHOOL_SETTINGS_HREF, SETTINGS_SECTIONS } from './_lib/sections';

// The settings screen (asms-polaris-ui mockups/settings.html, approved 2026-11-02): the list of
// settings sections on the left and the open section on the right. Below 1024px the list is its
// own page (/settings) and a section opens full width with a back arrow to it.

export function SettingsFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const me = useSchoolMe();
  const holdNavigation = useHoldNavigation();
  // /settings is the list on a narrow screen and the School settings section on a wide one.
  const index = pathname === '/settings';
  const capabilities = new Set(me.data?.capabilities ?? []);
  const capacities = new Set(me.data?.capacities ?? []);
  const groups = SETTINGS_SECTIONS.map((group) => ({
    heading: group.heading,
    items: visibleNav(group.items, capabilities, capacities),
  })).filter((group) => group.items.length > 0);
  const isCurrent = (href: string) =>
    href === SCHOOL_SETTINGS_HREF ? index || pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="mx-auto flex max-w-254 flex-col gap-5 lg:flex-row lg:items-start">
      <div className={cn('lg:sticky lg:top-0 lg:w-58 lg:shrink-0', !index && 'max-lg:hidden')}>
        <div className="lg:hidden">
          <PageHeader title="Settings" />
        </div>
        {groups.length > 0 && (
          <Card className="gap-0 p-1.5">
            <nav aria-label="Settings sections" className="flex flex-col">
              {groups.map((group, i) => (
                <div key={group.heading} className="flex flex-col">
                  <p className={cn('px-2 pb-1 text-xs font-medium text-text-secondary', i === 0 ? 'pt-1' : 'pt-2.5')}>
                    {group.heading}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const current = isCurrent(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={holdNavigation}
                        aria-current={current ? 'page' : undefined}
                        className={cn(
                          'flex h-8 items-center gap-2 rounded-lg px-2 text-sm font-medium text-text no-underline hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-border-focus',
                          // On the narrow list page nothing is open yet, so nothing is lit there.
                          current &&
                            (index
                              ? 'lg:bg-surface-selected lg:font-semibold lg:hover:bg-surface-selected'
                              : 'bg-surface-selected font-semibold hover:bg-surface-selected'),
                        )}
                      >
                        <Icon
                          className={cn('size-5 shrink-0 text-icon', current && (index ? 'lg:text-frame' : 'text-frame'))}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>
          </Card>
        )}
      </div>
      <div className={cn('min-w-0 flex-1 lg:max-w-190', index && 'max-lg:hidden')}>{children}</div>
    </div>
  );
}

/**
 * One settings section: its header (with the back arrow to the list below 1024px) and its cards,
 * or "You do not have access" when the user does not hold its key (the list hides it too).
 */
export function SettingsSection({
  title,
  description,
  allowed,
  noPermission,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  allowed: boolean;
  noPermission?: string;
  children: React.ReactNode;
}) {
  const me = useSchoolMe();
  return (
    <>
      <PageHeader
        title={title}
        description={description}
        back={{ href: '/settings', label: 'Back to settings', narrowOnly: true }}
      />
      {allowed ? (
        <div className="grid gap-4">{children}</div>
      ) : (
        // Nothing is decided until GET /me is in: a pending session is not a refusal.
        me.data && (
          <StateCard>
            <NoPermissionState description={noPermission} />
          </StateCard>
        )
      )}
    </>
  );
}
