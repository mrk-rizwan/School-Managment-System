'use client';

import { Capability, ErrorCode, normaliseIdentityDigits } from '@asms/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { PageHeader } from '@/components/app-shell';
import { ConfirmWithReasonDialog } from '@/components/confirm-with-reason-dialog';
import { FormField, FormRootError, applyApiError } from '@/components/form-field';
import { QueryStates } from '@/components/page-states';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { unwrap } from '@/lib/api/client';
import { ApiError, refusalMessage } from '@/lib/api/errors';
import {
  staffApi,
  type StaffDto,
  type StaffStatus,
  type UpdateStaffBody,
} from '@/lib/api/school-staff-contract';
import { formatDate } from '@/lib/format';
import { useCapabilities, useSchoolMe } from '@/lib/school-session';
import { tabClass } from '@/components/area-tabs';
import { cn } from '@/lib/utils';
import { blankToNull, formatIdentityInput } from '@/lib/validation';
import {
  ROLE_LABELS,
  STAFF_STATUS_LABELS,
  StaffMoreFields,
  StaffStatusBadge,
  staffFieldsSchema,
  staffKeys,
  type StaffFieldValues,
} from '../_lib/staff-ui';
import { accessKeys } from '../../custom-roles/_lib/custom-roles-ui';
import { StaffAttendanceMonth } from '../../staff-attendance/_lib/staff-attendance-month';
import { AssignmentsTab } from './assignments-tab';
import { contractKeys, ContractsTab } from './contracts-tab';
import { DeviceUserCard } from './device-user-card';
import { PermissionsTab } from './permissions-tab';
import { LoginAndRolesTab } from './roles-tab';
import { SalaryTab } from './salary-tab';

const TABS = ['details', 'roles', 'assignments', 'attendance', 'salary', 'contracts', 'permissions'] as const;
type Tab = (typeof TABS)[number];

/** contracts/slice-4.md §3.2, §3.4, §3.5 and §8. `initialTab` is `?tab=`; an unknown value is ignored. */
export function StaffDetail({ id, initialTab }: { id: string; initialTab?: string }) {
  const { can } = useCapabilities();
  const me = useSchoolMe();
  const [tab, setTab] = useState<Tab>(TABS.find((t) => t === initialTab) ?? 'details');
  const [statusOpen, setStatusOpen] = useState(false);
  // Slice 39: "End employment" on a contract opens the status dialog set to `left`.
  const [statusPreset, setStatusPreset] = useState<StaffStatus | ''>('');
  const staff = useQuery({
    queryKey: staffKeys.detail(id),
    queryFn: () => unwrap(staffApi.GET('/api/v1/staff/{id}', { params: { path: { id } } })),
  });

  return (
    <>
      <QueryStates
        query={staff}
        notFound={{
          title: 'Staff member not found',
          description: 'Find them in the staff list.',
        }}
      >
        {(data) => {
          // R74: nobody changes their own status or roles; the controls are hidden on one's own
          // record.
          const isSelf = data.userId !== null && data.userId === me.data?.id;
          const tabs: { id: Tab; label: string }[] = [
            { id: 'details', label: 'Details' },
            { id: 'roles', label: 'Login and roles' },
            // GET …/teacher-assignments needs class.manage (§1).
            ...(can(Capability.CLASS_MANAGE) ? [{ id: 'assignments' as const, label: 'Teaching assignments' }] : []),
            // GET …/attendance needs staff.view, which this page already needs (slice-12 §4.4).
            { id: 'attendance' as const, label: 'Attendance' },
            // Phase 3 slice 25: GET …/salary-structure needs staff.contract.manage or payroll.view.
            ...(can(Capability.STAFF_CONTRACT_MANAGE) || can(Capability.PAYROLL_VIEW) ? [{ id: 'salary' as const, label: 'Salary' }] : []),
            // Phase 5 slice 39: every contract route needs staff.contract.manage.
            ...(can(Capability.STAFF_CONTRACT_MANAGE) ? [{ id: 'contracts' as const, label: 'Contracts' }] : []),
            // GET …/permissions needs role.manage, never on one's own login (slice-7 §9, R47, R55).
            ...(can(Capability.ROLE_MANAGE) && data.userId && !isSelf
              ? [{ id: 'permissions' as const, label: 'Permissions' }]
              : []),
          ];
          // A `?tab=` this caller cannot see falls back to Details.
          const active: Tab = tabs.some((t) => t.id === tab) ? tab : 'details';
          const canChangeStatus = can(Capability.STAFF_STATUS_CHANGE) && !isSelf;

          return (
            <>
              <PageHeader
                back={{ href: '/staff', label: 'Staff' }}
                title={data.fullName}
                badges={<StaffStatusBadge status={data.status} />}
                description={data.designation ?? 'Staff member'}
              />
              {/* The detail look (student.png): tabs in the main column, the record's facts at the side.
                  Permissions keeps the full width for its three columns. */}
              <div
                className={cn(
                  'grid items-start gap-4',
                  active !== 'permissions' && 'lg:grid-cols-[minmax(0,1fr)_20rem]',
                )}
              >
                <div className="min-w-0">
                  {isSelf && (
                    <Alert className="mb-4">
                      <AlertDescription>
                        This is your own record. Another member of staff changes your status and roles.
                      </AlertDescription>
                    </Alert>
                  )}
                  <div role="tablist" aria-label="Staff member" className="mb-4 flex gap-0.5 overflow-x-auto">
                    {tabs.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        id={`staff-tab-${t.id}`}
                        aria-selected={active === t.id}
                        aria-controls={`staff-panel-${t.id}`}
                        onClick={() => setTab(t.id)}
                        className={tabClass(active === t.id)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div role="tabpanel" id={`staff-panel-${active}`} aria-labelledby={`staff-tab-${active}`}>
                    {/* Keyed by the last update so the form restarts from the saved values. */}
                    {active === 'details' && (
                      <>
                        <EditStaffForm key={data.updatedAt} staff={data} />
                        {/* Phase 5 slice 44: the biometric device user id (attendance.staff.manage). */}
                        <DeviceUserCard
                          key={`device-${data.updatedAt}`}
                          staff={data}
                          isSelf={isSelf || (me.data?.staffId ?? null) === data.id}
                        />
                      </>
                    )}
                    {active === 'roles' && <LoginAndRolesTab staff={data} isSelf={isSelf} />}
                    {active === 'assignments' && <AssignmentsTab staff={data} />}
                    {active === 'attendance' && (
                      <StaffAttendanceMonth source={{ kind: 'staff', staffId: data.id, name: data.fullName }} />
                    )}
                    {active === 'salary' && <SalaryTab staff={data} />}
                    {active === 'contracts' && (
                      <ContractsTab
                        staff={data}
                        canEndEmployment={canChangeStatus}
                        onEndEmployment={() => {
                          setStatusPreset('left');
                          setStatusOpen(true);
                        }}
                      />
                    )}
                    {active === 'permissions' && data.userId && <PermissionsTab staff={data} userId={data.userId} />}
                  </div>
                </div>
                {active !== 'permissions' && (
                <StaffSide
                  staff={data}
                  onChangeStatus={
                    canChangeStatus
                      ? () => {
                          setStatusPreset('');
                          setStatusOpen(true);
                        }
                      : undefined
                  }
                />
                )}
              </div>
              <ChangeStatusDialog
                key={`${statusPreset}-${statusOpen}`}
                staff={data}
                preset={statusPreset}
                open={statusOpen}
                onOpenChange={setStatusOpen}
              />
            </>
          );
        }}
      </QueryStates>
    </>
  );
}

// ---- Side cards (screens-web.md §4: contact, roles and status) ----

/** From the record this page already holds (student.png's side cards); status changes here, like the student record. */
function StaffSide({ staff, onChangeStatus }: { staff: StaffDto; onChangeStatus?: () => void }) {
  const roles = [...staff.systemRoles.map((r) => ROLE_LABELS[r]), ...staff.customRoleNames];
  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Contact</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-2 text-sm">
            <div>
              <dt className="text-text-secondary">Phone</dt>
              <dd className="tabular-nums">{staff.phone}</dd>
            </div>
            <div>
              <dt className="text-text-secondary">Designation</dt>
              <dd>{staff.designation ?? '—'}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Roles</CardTitle>
          {(staff.userId === null || roles.length === 0) && (
            <CardDescription>{staff.userId === null ? 'No login.' : 'No role in force.'}</CardDescription>
          )}
        </CardHeader>
        {roles.length > 0 && (
          <CardContent>
            <ul className="flex flex-wrap gap-1" aria-label="Roles in force">
              {roles.map((role) => (
                <li key={role}>
                  <Badge variant="outline">{role}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        )}
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Status</CardTitle>
          <CardDescription>
            {STAFF_STATUS_LABELS[staff.status]}
            {staff.joinedOn && ` · joined ${formatDate(staff.joinedOn)}`}
          </CardDescription>
        </CardHeader>
        {onChangeStatus && (
          <CardContent>
            <Button variant="outline" onClick={onChangeStatus}>
              Change status
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

// ---- Details (§3.4) ----

function EditStaffForm({ staff }: { staff: StaffDto }) {
  const queryClient = useQueryClient();
  const { can } = useCapabilities();
  const readOnly = !can(Capability.STAFF_UPDATE);
  // The CNIC is the login username, so it is locked once a login exists (§3.4, R24).
  const cnicLocked = staff.userId !== null;
  const [existingId, setExistingId] = useState<string | null>(null);
  const form = useForm<StaffFieldValues>({
    resolver: zodResolver(staffFieldsSchema),
    defaultValues: {
      fullName: staff.fullName,
      cnic: '',
      phone: staff.phone,
      designation: staff.designation ?? '',
      joinedOn: staff.joinedOn ?? '',
    },
    disabled: readOnly,
  });

  const refresh = () => void queryClient.invalidateQueries({ queryKey: staffKeys.all });
  const save = useMutation({
    mutationFn: (body: UpdateStaffBody) =>
      unwrap(staffApi.PATCH('/api/v1/staff/{id}', { params: { path: { id: staff.id } }, body })),
    onSuccess: (updated) => {
      queryClient.setQueryData(staffKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: staffKeys.list });
      toast.success('Staff member saved.');
    },
    onError: (error) => {
      const code = error instanceof ApiError ? error.code : null;
      if (code === ErrorCode.STAFF_CNIC_EXISTS) {
        const id = ((error as ApiError).details as { staffId?: unknown } | null)?.staffId;
        setExistingId(typeof id === 'string' ? id : null);
        form.setError('cnic', { message: (error as ApiError).message }, { shouldFocus: true });
        return;
      }
      if (code === ErrorCode.STAFF_CNIC_LOCKED) {
        // A login was issued meanwhile: the refreshed record shows the CNIC as locked.
        toast.error((error as ApiError).message);
        refresh();
        return;
      }
      if (code === ErrorCode.CONCURRENT_UPDATE) refresh();
      applyApiError(form, error);
    },
  });

  // Only what changed is sent; blank optional fields clear (null).
  const onSubmit = form.handleSubmit((values) => {
    setExistingId(null);
    const designation = blankToNull(values.designation);
    const joinedOn = values.joinedOn || null;
    const body: UpdateStaffBody = {
      ...(values.fullName.trim() !== staff.fullName && { fullName: values.fullName.trim() }),
      ...(!cnicLocked && values.cnic.trim() && { cnic: normaliseIdentityDigits(values.cnic) }),
      ...(values.phone.trim() !== staff.phone && { phone: values.phone.trim() }),
      ...(designation !== staff.designation && { designation }),
      ...(joinedOn !== staff.joinedOn && { joinedOn }),
    };
    if (Object.keys(body).length > 0) save.mutate(body);
  });

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Details</CardTitle>
        {readOnly && <CardDescription>You can view this record but not change it.</CardDescription>}
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={onSubmit} className="grid gap-4">
          <FormRootError form={form} />
          <FormField control={form.control} name="fullName" label="Full name" maxLength={200} />
          <div className="grid gap-1.5">
            <p className="text-sm font-medium">CNIC</p>
            <p className="font-mono text-sm text-muted-foreground">{staff.cnicMasked ?? 'Not recorded'}</p>
            {cnicLocked && (
              <p className="text-xs text-muted-foreground">
                This staff member has a login and the CNIC is its username, so it cannot be changed
                here.
              </p>
            )}
          </div>
          {!cnicLocked && !readOnly && (
            <FormField
              control={form.control}
              name="cnic"
              label={staff.hasCnic ? 'Replace CNIC (optional)' : 'Add CNIC (optional)'}
              hint="Leave blank to keep the current value."
              inputMode="numeric"
              autoComplete="off"
              placeholder="#####-#######-#"
              maxLength={15}
              format={formatIdentityInput}
            />
          )}
          {existingId && (
            <p className="-mt-2 text-sm">
              <Link href={`/staff/${existingId}`} className="font-medium underline underline-offset-4">
                Open existing staff member
              </Link>{' '}
              <span className="text-muted-foreground">— the record with this CNIC.</span>
            </p>
          )}
          <StaffMoreFields control={form.control} disabled={readOnly} />
          {!readOnly && (
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={save.isPending || !form.formState.isDirty}>
                {save.isPending ? 'Saving…' : 'Save changes'}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={save.isPending || !form.formState.isDirty}
                onClick={() => form.reset()}
              >
                Discard
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

// ---- Status (§3.5) ----

/** Legal moves (§3.5): `left → suspended` is refused. */
const NEXT_STATUSES: Record<StaffStatus, StaffStatus[]> = {
  active: ['suspended', 'left'],
  suspended: ['active', 'left'],
  left: ['active'],
};

/** What each move does, in the office's words (§3.5 effects, R17–R19, R70). */
function consequences(from: StaffStatus, to: StaffStatus, hasLogin: boolean): string[] {
  if (to === 'left') {
    return [
      ...(hasLogin
        ? [
            'Every role on their login is ended.',
            'They are signed out everywhere at once.',
          ]
        : []),
      'Every teaching assignment is ended.',
      'Re-hiring later restores nothing: roles and assignments must be given again.',
    ];
  }
  if (to === 'suspended') {
    return [
      ...(hasLogin ? ['They are signed out everywhere and cannot work as staff while suspended.'] : []),
      'Roles and teaching assignments are kept, and count again when they are made active.',
    ];
  }
  if (from === 'left') {
    return [
      'This is a re-hire. Nothing is restored.',
      'Give them a role and add their teaching assignments again.',
    ];
  }
  return ['Their roles and teaching assignments count again.'];
}

function ChangeStatusDialog({
  staff,
  preset = '',
  open,
  onOpenChange,
}: {
  staff: StaffDto;
  /** The status chosen on opening (slice 39's "End employment" opens it at `left`). */
  preset?: StaffStatus | '';
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const selectId = useId();
  const options = NEXT_STATUSES[staff.status];
  const [target, setTarget] = useState<StaffStatus | ''>(preset !== '' && options.includes(preset) ? preset : '');
  const change = useMutation({
    mutationFn: (reason: string) =>
      unwrap(
        staffApi.POST('/api/v1/staff/{id}/change-status', {
          params: { path: { id: staff.id } },
          body: { status: target as StaffStatus, reason },
        }),
      ),
    onSuccess: (updated) => {
      queryClient.setQueryData(staffKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: staffKeys.all });
      // Leaving ends grants and revokes, and status decides whether anything is in force.
      void queryClient.invalidateQueries({ queryKey: accessKeys.allPermissions });
      // Leaving ends the live contract (slice 39, R318).
      void queryClient.invalidateQueries({ queryKey: contractKeys.all });
      toast.success(`${updated.fullName}: status changed to ${STAFF_STATUS_LABELS[updated.status]}.`);
      close();
    },
    onError: (error) => {
      // The record changed meanwhile: show its current state behind the dialog.
      if (error instanceof ApiError && error.code === ErrorCode.ILLEGAL_STATUS_TRANSITION) {
        void queryClient.invalidateQueries({ queryKey: staffKeys.detail(staff.id) });
      }
    },
  });
  const close = () => {
    setTarget('');
    change.reset();
    onOpenChange(false);
  };

  return (
    <ConfirmWithReasonDialog
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title={`Change status: ${staff.fullName}`}
      description={`Currently ${STAFF_STATUS_LABELS[staff.status].toLowerCase()}.`}
      confirmLabel={target ? `Mark as ${STAFF_STATUS_LABELS[target].toLowerCase()}` : 'Change status'}
      minLength={3}
      maxLength={500}
      destructive={target === 'left' || target === 'suspended'}
      pending={change.isPending}
      confirmDisabled={target === ''}
      onConfirm={(reason) => change.mutate(reason)}
    >
      <div className="grid gap-1.5">
        <Label htmlFor={selectId}>New status</Label>
        <NativeSelect
          id={selectId}
          value={target}
          disabled={change.isPending}
          onChange={(event) => {
            setTarget(event.target.value as StaffStatus | '');
            change.reset();
          }}
        >
          <option value="">Choose…</option>
          {options.map((s) => (
            <option key={s} value={s}>
              {STAFF_STATUS_LABELS[s]}
            </option>
          ))}
        </NativeSelect>
      </div>
      {target && (
        <ul className="list-disc space-y-1 pl-5 text-sm" aria-label="What this does">
          {consequences(staff.status, target, staff.userId !== null).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      {change.error && (
        <Alert variant="destructive">
          <AlertDescription>{refusalMessage(change.error, 'record')}</AlertDescription>
        </Alert>
      )}
    </ConfirmWithReasonDialog>
  );
}
