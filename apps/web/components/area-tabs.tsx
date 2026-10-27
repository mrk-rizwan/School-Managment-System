'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export interface AreaTab {
  href: string;
  label: string;
}

/** The one tab look (Polaris, the index tabs of students.png), for links and in-page tabs alike. */
export const tabClass = (active: boolean) =>
  cn(
    'inline-flex h-7 shrink-0 items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap no-underline transition-colors focus-visible:outline-2 focus-visible:outline-border-focus',
    active ? 'bg-fill-transparent-selected text-text' : 'text-icon hover:bg-fill-transparent-hover hover:text-text',
  );

/**
 * An area's tab strip under its page header. The first tab is the area's root and is active only
 * on its own path; every other tab is active on its path and anything below it.
 */
export function AreaTabs({ label, tabs }: { label: string; tabs: readonly AreaTab[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="mb-4 flex gap-0.5 overflow-x-auto">
      {tabs.map(({ href, label: tabLabel }, index) => {
        const active = index === 0 ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={tabClass(active)}>
            {tabLabel}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * The views of one list, as tabs along the top of its index card (students.png: All, Unpaid…).
 * Each picks a filter value; the list itself stays on the page.
 */
export function FilterTabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-0.5 overflow-x-auto">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={tab.value === value}
          onClick={() => onChange(tab.value)}
          className={tabClass(tab.value === value)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
