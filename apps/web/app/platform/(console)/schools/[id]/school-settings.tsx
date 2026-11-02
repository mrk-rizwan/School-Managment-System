'use client';

import {
  ErrorCode,
  SMS_PROVIDER_CHOICES,
  WHATSAPP_PROVIDER_CHOICES,
  type SmsProviderChoice,
  type WhatsAppProviderChoice,
} from '@asms/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormField, FormRootError, applyApiError } from '@/components/form-field';
import { useSaveBar } from '@/components/save-bar';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { unwrap } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import {
  platformMessagingApi,
  type PlatformSettingsDto,
  type SchoolDto,
  type UpdateSchoolBody,
} from '@/lib/api/platform-messaging-contract';
import { platformKeys } from '@/lib/platform-session';
import { nameSchema } from '@/lib/validation';
import { SMS_PROVIDER_LABELS, WHATSAPP_PROVIDER_LABELS } from '../../messaging-ui';
import { useTimezoneOptions } from '../school-ui';

// The School details and Messaging cards (platform-school.html): one form behind one contextual
// save bar, sending one PATCH of only what changed (contract §4.4, contracts/slice-9.md §6.1). The
// short code is never sent; status changes go through the status dialog; the fee due day belongs
// to the principal after creation. A provider change never touches the school's live WhatsApp
// number: it decides which onboarding route the school's Messaging screen offers.

const schema = z.object({
  name: nameSchema(2, 200),
  timezone: z.string().min(1, 'Pick a time zone.'),
  smsMonthlyCap: z
    .string()
    .trim()
    .refine((v) => /^\d+$/.test(v) && Number(v) <= 100_000, 'Enter a whole number from 0 to 100,000.'),
  whatsappProvider: z.enum(WHATSAPP_PROVIDER_CHOICES),
  smsProvider: z.enum(SMS_PROVIDER_CHOICES),
});
type Values = z.infer<typeof schema>;

/** Keyed by the school's last update by the caller, so the form restarts from the saved values. */
export function SchoolSettings({ school }: { school: SchoolDto }) {
  const queryClient = useQueryClient();
  // The current defaults, to say what "platform default" means today.
  const settings = useQuery({
    queryKey: platformKeys.settings,
    queryFn: () => unwrap(platformMessagingApi.GET('/api/v1/platform/settings')),
  });
  const terminated = school.status === 'terminated';
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: school.name,
      timezone: school.timezone,
      smsMonthlyCap: String(school.smsMonthlyCap),
      whatsappProvider: school.whatsappProvider,
      smsProvider: school.smsProvider,
    },
  });

  const save = useMutation({
    mutationFn: (body: UpdateSchoolBody) =>
      unwrap(platformMessagingApi.PATCH('/api/v1/platform/schools/{id}', { params: { path: { id: school.id } }, body })),
    onSuccess: (updated, body) => {
      queryClient.setQueryData(platformKeys.school(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: platformKeys.schools });
      void queryClient.invalidateQueries({ queryKey: platformKeys.deliveryHealth });
      const detailsChanged = 'name' in body || 'timezone' in body;
      toast.success(detailsChanged ? 'School saved.' : 'Messaging settings saved.');
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === ErrorCode.SCHOOL_TERMINATED) {
        void queryClient.invalidateQueries({ queryKey: platformKeys.school(school.id) });
      }
      applyApiError(form, error);
    },
  });

  // Only what changed is sent; an unchanged form sends nothing.
  const onSubmit = form.handleSubmit((v) => {
    const cap = Number(v.smsMonthlyCap);
    const body: UpdateSchoolBody = {
      ...(v.name !== school.name && { name: v.name }),
      ...(v.timezone !== school.timezone && { timezone: v.timezone }),
      ...(cap !== school.smsMonthlyCap && { smsMonthlyCap: cap }),
      ...(v.whatsappProvider !== school.whatsappProvider && { whatsappProvider: v.whatsappProvider }),
      ...(v.smsProvider !== school.smsProvider && { smsProvider: v.smsProvider }),
    };
    if (Object.keys(body).length > 0) save.mutate(body);
  });

  const dirty = form.formState.isDirty && !terminated;
  useSaveBar(
    dirty
      ? {
          onSave: () => void onSubmit(),
          onDiscard: () => form.reset(),
          saving: save.isPending,
        }
      : null,
  );

  const timezoneOptions = useTimezoneOptions(school.timezone);
  const defaults = settings.data;

  if (terminated) return <FrozenSettings school={school} defaults={defaults} />;

  // A field-level error from the API lands on its field; anything else is shown once, above both cards.
  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4">
      <FormRootError form={form} />
      <Card>
        <CardHeader>
          <CardTitle>School details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <FormField control={form.control} name="name" label="School name" maxLength={200} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <p className="text-sm font-medium">Short code</p>
              <p className="flex h-8 items-center gap-1 text-sm">
                <span>{school.shortCode}</span>
                <span className="text-xs text-text-secondary">· cannot be changed</span>
              </p>
            </div>
            <FormField control={form.control} name="timezone" label="Time zone" options={timezoneOptions} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Messaging</CardTitle>
          <CardDescription>
            The school sees its SMS limit but cannot change it. A new limit applies to the next SMS; one below this
            month’s use holds back further SMS until next month.
          </CardDescription>
          <CardAction>
            <Link href="/platform/messaging" className="text-sm text-text-link hover:underline">
              Delivery health
            </Link>
          </CardAction>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="smsMonthlyCap"
              label="Monthly SMS limit"
              hint="SMS parts a month, 0 to 100,000. Follows the plan unless you change it here."
              inputMode="numeric"
              maxLength={6}
            />
            <FormField control={form.control} name="smsProvider" label="SMS provider" options={smsOptions(defaults)} />
          </div>
          <FormField
            control={form.control}
            name="whatsappProvider"
            label="WhatsApp provider"
            hint="Decides how the school connects a new number. A number already connected keeps working as it is."
            options={whatsappOptions(defaults)}
          />
        </CardContent>
      </Card>
    </form>
  );
}

function whatsappOptions(defaults: PlatformSettingsDto | undefined) {
  return WHATSAPP_PROVIDER_CHOICES.map((value: WhatsAppProviderChoice) => ({
    value,
    label:
      value === 'platform_default'
        ? `Platform default${defaults ? ` (now ${WHATSAPP_PROVIDER_LABELS[defaults.defaultWhatsappProvider]})` : ''}`
        : WHATSAPP_PROVIDER_LABELS[value],
    // A provider switched off on this deployment cannot be chosen (the API refuses it, 422).
    disabled:
      value !== 'platform_default' && defaults !== undefined && !defaults.enabledWhatsappProviders.includes(value),
  }));
}

function smsOptions(defaults: PlatformSettingsDto | undefined) {
  return SMS_PROVIDER_CHOICES.map((value: SmsProviderChoice) => ({
    value,
    label:
      value === 'platform_default'
        ? `Platform default${defaults ? ` (now ${SMS_PROVIDER_LABELS[defaults.defaultSmsProvider]})` : ''}`
        : SMS_PROVIDER_LABELS[value],
  }));
}

/** A terminated school's record is frozen: the values as read-only text, not disabled inputs. */
function FrozenSettings({ school, defaults }: { school: SchoolDto; defaults: PlatformSettingsDto | undefined }) {
  const label = <T extends string>(options: { value: T; label: string }[], value: T) =>
    options.find((o) => o.value === value)?.label ?? value;
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>School details</CardTitle>
          <CardDescription>This school is terminated. Its record is frozen and cannot be edited.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <ReadOnly label="School name" className="sm:col-span-2">
              {school.name}
            </ReadOnly>
            <ReadOnly label="Short code">{school.shortCode}</ReadOnly>
            <ReadOnly label="Time zone">{school.timezone.replaceAll('_', ' ')}</ReadOnly>
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Messaging</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <ReadOnly label="Monthly SMS limit">{school.smsMonthlyCap.toLocaleString('en-PK')}</ReadOnly>
            <ReadOnly label="SMS provider">{label(smsOptions(defaults), school.smsProvider)}</ReadOnly>
            <ReadOnly label="WhatsApp provider" className="sm:col-span-2">
              {label(whatsappOptions(defaults), school.whatsappProvider)}
            </ReadOnly>
          </dl>
        </CardContent>
      </Card>
    </>
  );
}

function ReadOnly({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <dt className="text-sm font-medium">{label}</dt>
      <dd className="mt-1 text-text-secondary">{children}</dd>
    </div>
  );
}
