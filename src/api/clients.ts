import type { APIRequestContext, PlaywrightWorkerArgs } from '@playwright/test';
import { BASE_URL } from '../env.js';

/** A request context that sends only the headers given, so no pool sandbox leaks into it. */
export function newClient(
  playwright: PlaywrightWorkerArgs['playwright'],
  headers: Record<string, string> = {},
): Promise<APIRequestContext> {
  return playwright.request.newContext({ baseURL: BASE_URL, extraHTTPHeaders: headers });
}
