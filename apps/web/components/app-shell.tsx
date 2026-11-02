'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ArrowLeftIcon, BellIcon, ChevronRightIcon, MenuIcon, SearchIcon, SettingsIcon, XIcon, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { listSearchTerm } from '@/lib/list-search';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SaveBar, SaveBarProvider, useHoldNavigation, useSaveBarState } from '@/components/save-bar';
import {
  NAV_GROUPS,
  NAV_GROUP_LABELS,
  currentHref,
  platformNav,
  schoolNav,
  visibleNav,
  type NavGroup,
  type NavItem,
} from '@/lib/nav';

const NAV = { school: schoolNav, platform: platformNav };

/**
 * The admin frame shared by the school console and the platform console (asms-polaris-ui,
 * home.png): a dark 56px top bar with the ASMS mark, the search and the account menu; below it the
 * grey canvas with a 12px top-left radius, the grouped grey sidebar and the page. At desktop width
 * (lg, 1024px+) the sidebar is fixed; below it, it opens as a drawer from the menu button.
 * The nav config is chosen here by key, not passed in: its icons are components, which cannot
 * cross from a server layout to this client component.
 */
export function AppShell({
  title,
  nav,
  capabilities = [],
  capacities = [],
  account,
  children,
}: {
  /** The school's name (or the platform's), shown in the account chip. */
  title: string;
  nav: keyof typeof NAV;
  /** Effective capabilities of the signed-in user; entries needing others are hidden. */
  capabilities?: readonly string[];
  /** Active capacities (staff, guardian, student); a capacity's own entries need it. */
  capacities?: readonly string[];
  /** The signed-in person, once known: the account menu appears with it. */
  account?: { name: string; accountHref?: string; onSignOut: () => void; signingOut: boolean };
  children: React.ReactNode;
}) {
  return (
    <SaveBarProvider>
      <Frame title={title} nav={nav} capabilities={capabilities} capacities={capacities} account={account}>
        {children}
      </Frame>
    </SaveBarProvider>
  );
}

function Frame({
  title,
  nav,
  capabilities,
  capacities,
  account,
  children,
}: {
  title: string;
  nav: keyof typeof NAV;
  capabilities: readonly string[];
  capacities: readonly string[];
  account?: { name: string; accountHref?: string; onSignOut: () => void; signingOut: boolean };
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { bar, held, hold } = useSaveBarState();
  const capabilitySet = new Set(capabilities);
  const items = visibleNav(NAV[nav], capabilitySet, new Set(capacities));
  // Family logins and the platform get a short flat list; staff get the grouped one.
  const flat = nav === 'platform' || !capacities.includes('staff');
  const search =
    nav === 'platform' ? (account ? SCHOOL_SEARCH : null) : capabilitySet.has('student.view') ? STUDENT_SEARCH : null;

  return (
    <div className="min-h-svh bg-frame print:bg-surface">
      <header className="sticky top-0 z-30 grid h-14 grid-cols-[auto_1fr_auto] items-center gap-3 bg-frame pr-3 pl-2 sm:pl-4 lg:grid-cols-[var(--spacing-sidebar)_1fr_var(--spacing-sidebar)] lg:gap-6 print:hidden">
        <div className="flex min-w-0 items-center gap-1">
          <Button
            variant="inverse-secondary"
            size="icon"
            className="bg-transparent shadow-none lg:hidden"
            aria-label="Open navigation"
            onClick={() => setDrawerOpen(true)}
          >
            <MenuIcon />
          </Button>
          <Brand platform={nav === 'platform'} />
        </div>
        {bar ? (
          <SaveBar bar={bar} held={held} />
        ) : (
          <>
            {search ? <TopBarSearch key={search.label} {...search} /> : <div />}
            <div className="flex min-w-0 items-center justify-end gap-1.5">
              {nav === 'school' && account && (
                <Link
                  href="/inbox"
                  aria-label="Inbox"
                  className="grid size-9 place-items-center rounded-lg text-text-inverse hover:bg-on-frame-hover"
                >
                  <BellIcon className="size-5" strokeWidth={1.75} />
                </Link>
              )}
              {account && <AccountMenu title={title} account={account} />}
            </div>
          </>
        )}
      </header>

      <div className="relative h-[calc(100svh-var(--spacing-topbar))] overflow-hidden rounded-t-xl bg-canvas lg:grid lg:grid-cols-[var(--spacing-sidebar)_1fr] lg:grid-rows-[minmax(0,1fr)] print:block print:h-auto print:overflow-visible print:rounded-none print:bg-surface">
        {drawerOpen && (
          <div
            className="fixed inset-0 top-14 z-30 bg-frame/40 lg:hidden"
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
          />
        )}
        <aside
          className={cn(
            'fixed top-14 bottom-0 left-0 z-40 flex w-60 flex-col bg-nav transition-transform lg:static lg:h-full lg:translate-x-0 print:hidden',
            drawerOpen ? 'translate-x-0' : '-translate-x-full',
          )}
          aria-label="Main navigation"
        >
          <div className="flex justify-end px-3 pt-2 lg:hidden">
            <Button variant="ghost" size="icon-sm" aria-label="Close navigation" onClick={() => setDrawerOpen(false)}>
              <XIcon />
            </Button>
          </div>
          <SidebarNav
            items={items}
            flat={flat}
            onNavigate={(event) => {
              // Unsaved edits hold the page: the save bar says why.
              if (bar) {
                event.preventDefault();
                hold();
                return;
              }
              setDrawerOpen(false);
            }}
          />
        </aside>
        <main className="h-full min-w-0 overflow-y-auto px-4 pt-6 pb-16 sm:px-6 print:h-auto print:overflow-visible print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}

/**
 * The ASMS mark and name. Never another product's logo or name (asms-polaris-ui rule 6). The
 * provider's console adds a small "Platform" badge (platform-schools.html).
 */
function Brand({ platform }: { platform: boolean }) {
  return (
    <span className="flex items-center gap-2 pl-1 text-brand font-bold tracking-[-0.4px] text-surface">
      <svg viewBox="0 0 28 28" className="size-7 shrink-0" aria-hidden="true">
        <rect width="28" height="28" rx="7" className="fill-surface" />
        <path d="M14 5.5 21.5 8v5.6c0 4.5-3.1 7.6-7.5 9-4.4-1.4-7.5-4.5-7.5-9V8z" className="fill-frame" />
        <path
          d="M10 12.1c1.5-.55 2.9-.4 4 .5 1.1-.9 2.5-1.05 4-.5v5.3c-1.5-.55-2.9-.4-4 .5-1.1-.9-2.5-1.05-4-.5z"
          className="fill-surface"
        />
        <path d="M14 12.6v5.3" className="stroke-frame" strokeWidth=".9" />
      </svg>
      <span className="hidden sm:inline">asms</span>
      {platform && (
        <span className="rounded-md border-[0.66px] border-border-inverse bg-surface-inverse px-1.5 text-2xs leading-[18px] font-medium tracking-normal text-text-inverse">
          Platform
        </span>
      )}
    </span>
  );
}

type TopSearch = {
  /** The search box's accessible name. */
  label: string;
  placeholder: string;
  /** The list the search opens, with `q` when there is one. */
  href: (q: string | undefined) => string;
  /** Said instead of searching when the term is an identity number. */
  identityMessage: string;
};

/**
 * The school console searches students by name or admission number: the one search the API
 * offers. An identity number is never sent anywhere from here (it would land in a URL); the
 * Students page has the B-Form lookup for that.
 */
const STUDENT_SEARCH: TopSearch = {
  label: 'Find students',
  placeholder: 'Search students by name or admission number',
  href: (q) => (q ? `/students?q=${encodeURIComponent(q)}` : '/students'),
  identityMessage: 'Identity numbers are not searched here. Use “Find by B-Form” on Students.',
};

/** The platform console searches schools by name or short code (platform-schools.html). */
const SCHOOL_SEARCH: TopSearch = {
  label: 'Find schools',
  placeholder: 'Search schools by name or short code',
  href: (q) => (q ? `/platform/schools?q=${encodeURIComponent(q)}` : '/platform/schools'),
  identityMessage: 'Schools are found by name or short code.',
};

function TopBarSearch({ label, placeholder, href, identityMessage }: TopSearch) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', focus);
    return () => window.removeEventListener('keydown', focus);
  }, []);

  const go = () => {
    const field = input.current;
    if (!field) return;
    const { q, identity, hint } = listSearchTerm(field.value);
    if (identity) {
      field.value = '';
      toast(identityMessage);
      return;
    }
    if (hint) {
      toast(hint);
      return;
    }
    router.push(href(q));
  };

  return (
    <div
      role="search"
      className="relative hidden h-9 w-full max-w-150 items-center gap-2 justify-self-center rounded-lg border-[0.66px] border-border-inverse bg-surface-inverse pr-1.5 pl-2.5 text-text-inverse-secondary focus-within:border-text-inverse-secondary md:flex"
    >
      <SearchIcon className="size-4.5 shrink-0" aria-hidden="true" />
      <input
        ref={input}
        type="search"
        aria-label={label}
        enterKeyHint="search"
        onKeyDown={(event) => {
          if (event.key === 'Enter') go();
        }}
        placeholder={placeholder}
        autoComplete="off"
        maxLength={100}
        className="h-full min-w-0 flex-1 bg-transparent text-sm text-text-inverse outline-none placeholder:text-text-inverse-secondary"
      />
      <kbd className="hidden gap-0.5 font-sans lg:inline-flex" aria-hidden="true">
        <span className="grid h-5 min-w-5 place-items-center rounded-sm bg-kbd px-1 text-2xs font-medium text-kbd-text">
          Ctrl
        </span>
        <span className="grid h-5 min-w-5 place-items-center rounded-sm bg-kbd px-1 text-2xs font-medium text-kbd-text">
          K
        </span>
      </kbd>
    </div>
  );
}

function AccountMenu({
  title,
  account,
}: {
  title: string;
  account: { name: string; accountHref?: string; onSignOut: () => void; signingOut: boolean };
}) {
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex h-9 min-w-0 items-center gap-2 rounded-lg pr-2.5 pl-1 text-sm font-medium whitespace-nowrap text-text-inverse outline-none hover:bg-on-frame-hover focus-visible:outline-2 focus-visible:outline-border-focus aria-expanded:bg-on-frame-hover"
        aria-label={`Account menu for ${account.name}`}
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-avatar text-xs font-semibold text-surface">
          {initials(title)}
        </span>
        <span className="hidden truncate sm:inline">{title}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate text-sm text-text">{account.name}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {account.accountHref && (
          <DropdownMenuItem onClick={() => router.push(account.accountHref!)}>Your account</DropdownMenuItem>
        )}
        <DropdownMenuItem disabled={account.signingOut} onClick={account.onSignOut}>
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function initials(name: string): string {
  const words = name.split(/\s+/).filter((word) => /^[A-Za-z]/.test(word));
  return ((words[0]?.[0] ?? '') + (words[1]?.[0] ?? '')).toUpperCase() || 'A';
}

type NavigateHandler = (event: React.MouseEvent<HTMLAnchorElement>) => void;

function SidebarNav({ items, flat, onNavigate }: { items: NavItem[]; flat: boolean; onNavigate: NavigateHandler }) {
  const pathname = usePathname();
  const current = currentHref(items, pathname);
  const [collapsed, setCollapsed] = useState<ReadonlySet<NavGroup>>(new Set());
  const hrefs = new Set(items.map((item) => item.href));
  // An entry whose parent the user cannot see stands on its own.
  const isChild = (item: NavItem) => item.parent !== undefined && hrefs.has(item.parent);
  const childrenOf = (href: string) => items.filter((item) => item.parent === href && hrefs.has(href));
  const settings = items.filter((item) => item.group === 'settings');

  return (
    <nav className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-px overflow-y-auto px-3 pt-3 pb-2">
        {NAV_GROUPS.filter((group) => group !== 'settings').map((group) => {
          const entries = items.filter((item) => item.group === group && !isChild(item));
          if (entries.length === 0) return null;
          const heading = !flat && group !== 'main';
          const open = !heading || !collapsed.has(group);
          return (
            <div key={group} className="contents">
              {heading && (
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() =>
                    setCollapsed((previous) => {
                      const next = new Set(previous);
                      if (next.has(group)) next.delete(group);
                      else next.add(group);
                      return next;
                    })
                  }
                  className="mt-4 flex h-7 shrink-0 items-center justify-between rounded-lg pr-1 pl-2 text-xs font-medium text-text-secondary hover:bg-nav-hover focus-visible:outline-2 focus-visible:outline-border-focus"
                >
                  {NAV_GROUP_LABELS[group]}
                  <ChevronRightIcon className="size-4 text-icon-secondary" aria-hidden="true" />
                </button>
              )}
              {open &&
                entries.map((item) => (
                  <NavEntry
                    key={item.href}
                    item={item}
                    sub={childrenOf(item.href)}
                    current={current}
                    onNavigate={onNavigate}
                  />
                ))}
            </div>
          );
        })}
      </div>
      {/* Settings stays in view at the bottom, however long the list above it. With more than one
          settings page it opens the settings screen, whose own section list leads to the rest
          (mockups/settings.html), and it is lit on every one of them. */}
      {settings.length > 0 && (
        <div className="flex shrink-0 flex-col gap-px px-3 pt-2 pb-4">
          {settings.length === 1 ? (
            <NavEntry item={settings[0]} sub={[]} current={current} onNavigate={onNavigate} />
          ) : (
            <NavEntry
              item={{ ...settings[0], href: '/settings', label: 'Settings', icon: SettingsIcon }}
              sub={[]}
              current={
                settings.some((item) => item.href === current) || pathname === '/settings' || pathname.startsWith('/settings/')
                  ? '/settings'
                  : current
              }
              onNavigate={onNavigate}
            />
          )}
        </div>
      )}
    </nav>
  );
}

/** One sidebar entry and, while it or one of them is current, its sub-items. */
function NavEntry({
  item,
  sub,
  current,
  onNavigate,
}: {
  item: NavItem;
  sub: NavItem[];
  current: string | undefined;
  onNavigate: NavigateHandler;
}) {
  const Icon = item.icon;
  const subActive = sub.some((child) => child.href === current);
  const active = subActive || item.href === current;
  const selfCurrent = item.href === current;
  return (
    <>
      <Link
        href={item.href}
        onClick={onNavigate}
        aria-current={selfCurrent ? 'page' : undefined}
        className={cn(
          'flex h-7 shrink-0 items-center gap-2 rounded-lg pr-1 pl-2 text-sm font-medium tracking-[-0.08px] text-text no-underline hover:bg-nav-hover focus-visible:outline-2 focus-visible:outline-border-focus',
          active && 'bg-nav-selected font-semibold shadow-nav-selected hover:bg-nav-selected',
        )}
      >
        <Icon className={cn('size-5 shrink-0', active ? 'text-frame' : 'text-icon')} strokeWidth={1.75} aria-hidden="true" />
        <span className="truncate">{item.label}</span>
      </Link>
      {active &&
        sub.map((child) => (
          <Link
            key={child.href}
            href={child.href}
            onClick={onNavigate}
            aria-current={child.href === current ? 'page' : undefined}
            className={cn(
              'flex h-7 shrink-0 items-center rounded-lg pr-1 pl-9 text-sm font-normal text-text-secondary no-underline hover:bg-nav-hover focus-visible:outline-2 focus-visible:outline-border-focus',
              child.href === current && 'font-semibold text-text',
            )}
          >
            <span className="truncate">{child.label}</span>
          </Link>
        ))}
    </>
  );
}

/**
 * The page header (asms-polaris-ui components.md): an optional back arrow, the title at 20px,
 * inline status badges, an optional line of secondary text, and the actions on the right
 * (secondary buttons, then at most one primary).
 */
export function PageHeader({
  title,
  icon: Icon,
  description,
  back,
  badges,
  actions,
}: {
  title: string;
  /** An index page's icon before its title (students.png). */
  icon?: LucideIcon;
  description?: React.ReactNode;
  /**
   * Where the back arrow goes, and what it is called for screen readers. `narrowOnly` shows it
   * below 1024px only (a settings section returning to the settings list). Unsaved edits hold it.
   */
  back?: { href: string; label: string; narrowOnly?: boolean };
  badges?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const holdNavigation = useHoldNavigation();
  return (
    <div className="mb-4 flex flex-wrap items-start gap-x-2 gap-y-3">
      {back && (
        <Link
          href={back.href}
          aria-label={back.label}
          onClick={holdNavigation}
          className={cn(
            '-ml-1 mt-1 grid size-7 shrink-0 place-items-center rounded-lg text-icon hover:bg-fill-transparent-hover focus-visible:outline-2 focus-visible:outline-border-focus',
            back.narrowOnly && 'lg:hidden',
          )}
        >
          <ArrowLeftIcon className="size-5" strokeWidth={1.75} />
        </Link>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex min-h-9 flex-wrap items-center gap-2">
          {Icon && <Icon className="size-5 shrink-0 text-text" strokeWidth={1.75} aria-hidden="true" />}
          <h1 className="text-xl font-bold tracking-[-0.2px] text-text">{title}</h1>
          {badges}
        </div>
        {description && <p className="mt-0.5 text-sm text-text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex min-h-9 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
