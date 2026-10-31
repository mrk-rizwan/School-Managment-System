'use client';

import { useQuery } from '@tanstack/react-query';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { unwrap } from '@/lib/api/client';
import { platform } from '@/lib/api/platform-contract';
import { platformKeys } from '@/lib/platform-session';

// Development only: "Fill with demo data" (docs/DEMO-DATA.md). The API answers enabled: false
// everywhere but a developer machine, and then nothing here renders.

/** Whether demo data may be added, and each fill since the API started; polled while one runs. */
export function useDemoData() {
  return useQuery({
    queryKey: platformKeys.demoData,
    queryFn: () => unwrap(platform.GET('/api/v1/platform/demo-data')),
    refetchInterval: (query) => (query.state.data?.runs.some((r) => r.state === 'running') ? 3000 : false),
  });
}

/** Asks the API to issue the demo principal and fill the school in the background. */
export function startDemoData(schoolId: string) {
  return unwrap(platform.POST('/api/v1/platform/schools/{id}/demo-data', { params: { path: { id: schoolId } } }));
}

/** The school's fill, if one ran since the API started. */
export function DemoDataBanner({ schoolId, shortCode }: { schoolId: string; shortCode: string }) {
  const demo = useDemoData();
  const run = demo.data?.runs.find((r) => r.schoolId === schoolId);
  if (!run) return null;
  if (run.state === 'running') {
    return (
      <Alert variant="info" role="status">
        <AlertTitle>Adding demo data</AlertTitle>
        <AlertDescription>
          <p>{run.step}. This takes about seven minutes; you can leave this page.</p>
          {run.waitingForWorker && (
            <p>
              The fee charges wait for the background worker. Start it in another terminal:{' '}
              <code>pnpm --filter @asms/api worker</code>
            </p>
          )}
        </AlertDescription>
      </Alert>
    );
  }
  if (run.state === 'failed') {
    return (
      <Alert variant="critical">
        <AlertTitle>Demo data stopped</AlertTitle>
        <AlertDescription>
          <p>
            It stopped at “{run.step}”: {run.error}. What was added before that stays. Create another school to try
            again.
          </p>
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <Alert variant="success" role="status">
      <AlertTitle>Demo data added</AlertTitle>
      <AlertDescription>
        <p>
          Sign in at /login with school code <strong>{shortCode}</strong>. The demo principal, office, teacher and
          parent logins are listed in docs/DEMO-DATA.md.
        </p>
      </AlertDescription>
    </Alert>
  );
}
