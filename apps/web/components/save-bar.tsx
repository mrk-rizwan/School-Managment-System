'use client';

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CircleAlertIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * The contextual save bar (asms-polaris-ui components.md, attendance.png). An editable page calls
 * `useSaveBar` while it holds unsaved edits; the app shell then replaces its top bar with
 * "Unsaved changes · Discard · Save", warns before the tab closes, and holds sidebar navigation
 * until the edits are saved or discarded. Every editable page uses it instead of a bottom Save.
 */
export type SaveBarOptions = {
  /** The detail after "Unsaved changes", e.g. "3 marks changed". */
  detail?: string;
  onSave: () => void;
  onDiscard: () => void;
  saving?: boolean;
  saveLabel?: string;
  /** Save cannot be pressed yet (a field to fix first); Discard still can. */
  saveDisabled?: boolean;
};

type Registered = Omit<SaveBarOptions, 'onSave' | 'onDiscard'> & { save: () => void; discard: () => void };

type SaveBarContextValue = {
  bar: Registered | null;
  register: (bar: Registered | null) => void;
  /** Set briefly when navigation was held, so the bar can say why. */
  held: boolean;
  hold: () => void;
};

const SaveBarContext = createContext<SaveBarContextValue | null>(null);

export function SaveBarProvider({ children }: { children: React.ReactNode }) {
  const [bar, register] = useState<Registered | null>(null);
  const [held, setHeld] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const value = useMemo<SaveBarContextValue>(
    () => ({
      bar,
      register,
      held,
      hold: () => {
        setHeld(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setHeld(false), 2500);
      },
    }),
    [bar, held],
  );
  return <SaveBarContext.Provider value={value}>{children}</SaveBarContext.Provider>;
}

/** The bar the shell draws, or null when nothing is unsaved. */
export function useSaveBarState(): SaveBarContextValue {
  const context = useContext(SaveBarContext);
  if (!context) throw new Error('useSaveBarState must be used inside SaveBarProvider');
  return context;
}

/**
 * The click handler for an in-page link that leaves the page (a back arrow, a section list):
 * while edits are unsaved it stays put and the bar says why, as the sidebar does. Does nothing
 * outside the app shell.
 */
export function useHoldNavigation(): (event: React.MouseEvent<HTMLAnchorElement>) => void {
  const context = useContext(SaveBarContext);
  return (event) => {
    if (!context?.bar) return;
    event.preventDefault();
    context.hold();
  };
}

/**
 * Shows the save bar while `options` is not null (pass null when the page has no unsaved edits).
 * The callbacks are read at click time, so they may change on every render.
 */
export function useSaveBar(options: SaveBarOptions | null): void {
  const context = useContext(SaveBarContext);
  if (!context) throw new Error('useSaveBar must be used inside the app shell');
  const { register } = context;
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });
  const active = options !== null;
  const detail = options?.detail;
  const saving = options?.saving;
  const saveLabel = options?.saveLabel;
  const saveDisabled = options?.saveDisabled;

  useEffect(() => {
    if (!active) return;
    register({
      detail,
      saving,
      saveLabel,
      saveDisabled,
      save: () => latest.current?.onSave(),
      discard: () => latest.current?.onDiscard(),
    });
    return () => register(null);
  }, [active, detail, saving, saveLabel, saveDisabled, register]);

  useEffect(() => {
    if (!active) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);
}

/** The dot beside a row (or cell) that holds an unsaved edit (attendance.png). */
export function UnsavedDot() {
  return (
    <span className="ml-1.5 inline-block size-1.5 rounded-full bg-text-link align-middle" title="Not saved yet">
      <span className="sr-only">, not saved yet</span>
    </span>
  );
}

/** The bar itself, drawn by the shell in the top bar's centre column. */
export function SaveBar({ bar, held }: { bar: Registered; held: boolean }) {
  return (
    <div className="flex w-full max-w-150 items-center gap-2 justify-self-center text-text-inverse" data-testid="save-bar">
      <CircleAlertIcon className="size-5 shrink-0" aria-hidden="true" />
      <p className="min-w-0 truncate text-base font-semibold" role="status" aria-live="polite">
        {held ? 'Save or discard your changes first' : 'Unsaved changes'}
        {!held && bar.detail && (
          <span className="text-sm font-normal text-text-inverse-secondary"> · {bar.detail}</span>
        )}
      </p>
      <div className="ml-auto flex shrink-0 gap-2">
        <Button variant="inverse-secondary" disabled={bar.saving} onClick={bar.discard}>
          Discard
        </Button>
        <Button variant="inverse-primary" disabled={bar.saving || bar.saveDisabled} onClick={bar.save}>
          {bar.saving ? 'Saving…' : (bar.saveLabel ?? 'Save')}
        </Button>
      </div>
    </div>
  );
}
