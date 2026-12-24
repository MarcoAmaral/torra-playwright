export interface SeenResponse {
  method: string;
  url: string;
  status: number;
  /** The x-vercel-mitigated header, set when the hosting platform's edge intervened. */
  mitigated?: string;
}

export function rateLimitProblem(responses: ReadonlyArray<SeenResponse>): string | undefined {
  for (const { method, url, status } of responses) {
    const { pathname } = new URL(url);
    if (status === 429 && pathname.startsWith('/torra/api/')) {
      return `Torra rate-limited this run (429 on ${method} ${pathname}). Rerun after a minute; the test did not fail on its own merits.`;
    }
  }
  return undefined;
}

export function challengeProblem(responses: ReadonlyArray<SeenResponse>): string | undefined {
  const challenged = responses.find((response) => response.mitigated);
  if (!challenged) return undefined;
  return `The hosting platform challenged this run (${challenged.status}, x-vercel-mitigated: ${challenged.mitigated}); requests are being blocked before they reach Torra.`;
}

export function checkNoRetry(retry: number): void {
  if (retry > 0) {
    throw new Error(
      'This test creates a sandbox and must not retry. Put it in a file with test.describe.configure({ retries: 0 }).',
    );
  }
}

const RECORDED = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'fetch']);

interface Replied {
  url(): string;
  status(): number;
  headers(): Record<string, string>;
}

/** Wraps a request context so every response of its request methods is added to `sink`. */
export function recordResponses<T extends object>(context: T, sink: SeenResponse[]): T {
  return new Proxy(context, {
    get(target, property) {
      const value: unknown = Reflect.get(target, property, target);
      if (typeof property !== 'string' || typeof value !== 'function') return value;
      const call = value as (...args: unknown[]) => unknown;
      if (!RECORDED.has(property)) return call.bind(target);
      return async (...args: unknown[]) => {
        const response = (await call.apply(target, args)) as Replied;
        const options = args[1] as { method?: string } | undefined;
        const method = property === 'fetch' ? (options?.method ?? 'GET') : property.toUpperCase();
        sink.push({
          method: method.toUpperCase(),
          url: response.url(),
          status: response.status(),
          mitigated: response.headers()['x-vercel-mitigated'],
        });
        return response;
      };
    },
  });
}
