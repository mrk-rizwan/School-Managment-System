import { z } from 'zod';

// A JSON client for the API's own HTTP routes, used by the demo filler (demo-seeder.ts). Writing
// through the routes runs the real guards, validation, services and audit, never SQL. Each reply
// is checked against the schema the caller reads (no type assertions in src).

export type ApiCallOptions = { token?: string; body?: unknown; idempotencyKey?: string };
/** `reply` is what the caller reads from the answer (z.unknown() for nothing). */
export type ApiCall = <S extends z.ZodType>(
  method: string,
  path: string,
  options: ApiCallOptions & { reply: S },
) => Promise<z.infer<S>>;

/** A refused call: the route, status and error code with the refused field names, never a value. */
export class ApiCallError extends Error {
  constructor(status: number, code: string, where: string) {
    super(`${where}: ${status} ${code}`);
  }
}

const errorEnvelope = z.object({
  error: z.object({
    code: z.string().optional(),
    details: z
      .object({ fields: z.array(z.object({ path: z.string().optional(), code: z.string().optional() })).optional() })
      .nullish(),
  }),
});

/** A client for one base URL. A 429 is waited out (up to five times), as the API asks. */
export function apiClient(baseUrl: string, appVersion: string): ApiCall {
  return async (method, path, options) => {
    const headers: Record<string, string> = { Accept: 'application/json', 'X-App-Version': appVersion };
    if (options.token) headers.Authorization = `Bearer ${options.token}`;
    if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey;
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';
    let response: Response;
    for (let attempt = 1; ; attempt += 1) {
      response = await fetch(`${baseUrl}/api/v1${path}`, {
        method,
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
      });
      if (response.status !== 429 || attempt > 5) break;
      const wait = Math.min(Number(response.headers.get('Retry-After')) || 30, 65);
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
    }
    const text = await response.text();
    const where = `${method} ${path.split('?')[0]}`;
    let json: unknown = null;
    try {
      if (text !== '') json = JSON.parse(text);
    } catch {
      // A parse error quotes the body: report the route and status only.
      throw new ApiCallError(response.status, 'UNPARSEABLE_REPLY', where);
    }
    if (!response.ok) {
      const error = errorEnvelope.safeParse(json).data?.error;
      const fields = (error?.details?.fields ?? []).map((f) => `${f.path}:${f.code}`).join(',');
      throw new ApiCallError(response.status, `${error?.code ?? 'UNKNOWN'}${fields ? ` [${fields}]` : ''}`, where);
    }
    const reply = options.reply.safeParse(json);
    if (!reply.success) throw new ApiCallError(response.status, 'UNEXPECTED_REPLY', where);
    return reply.data;
  };
}

/** The academic year covering `today`: April to March. */
export function yearFor(today: string): { name: string; startsOn: string; endsOn: string } {
  const year = Number(today.slice(0, 4));
  const start = Number(today.slice(5, 7)) >= 4 ? year : year - 1;
  return {
    name: `${start}-${String((start + 1) % 100).padStart(2, '0')}`,
    startsOn: `${start}-04-01`,
    endsOn: `${start + 1}-03-31`,
  };
}

export const addDays = (date: string, days: number): string =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
