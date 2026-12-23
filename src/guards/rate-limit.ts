export interface SeenResponse {
  method: string;
  url: string;
  status: number;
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
