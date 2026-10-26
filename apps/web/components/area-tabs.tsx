'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export interface AreaTab {
  href: string;
  label: string;
}

/**
 * An area's tab strip under its page header, in the Polaris tab look (the index tabs of students.png). The first tab is the area's root and is active only
 * on its own path; every other tab is active on its path and anything below it.
 */
export function AreaTabs({ label, tabs }: { label: string; tabs: readonly AreaTab[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="mb-4 flex gap-0.5 overflow-x-auto">
      {tabs.map(({ href, label: tabLabel }, index) => {
        const active = index === 0 ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex h-7 shrink-0 items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap no-underline transition-colors focus-visible:outline-2 focus-visible:outline-border-focus',
              active ? 'bg-fill-transparent-selected text-text' : 'text-icon hover:bg-fill-transparent-hover hover:text-text',
            )}
          >
            {tabLabel}
          </Link>
        );
      })}
    </nav>
  );
}
