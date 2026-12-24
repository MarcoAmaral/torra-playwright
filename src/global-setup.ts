import { POOL_ENV } from './api/sandboxes.js';
import { requireCleanKey } from './env.js';
import { POOL_FILE, createPendingSandbox, sweepCreated } from './release-marker.js';

const POOL_SIZE = 3;

// The returned function is Playwright's global teardown. With TORRA_SKIP_POOL the pool belongs to
// whoever supplied it, so the teardown only sweeps the sandboxes this run created itself.
export async function runGlobalSetup(
  env: NodeJS.ProcessEnv,
  sweep: (extraIds: readonly string[]) => Promise<void> = sweepCreated,
): Promise<() => Promise<void>> {
  if (env.TORRA_SKIP_POOL === '1') return () => sweep([]);

  const key = requireCleanKey();
  const ids: string[] = [];
  try {
    for (let i = 0; i < POOL_SIZE; i++) ids.push((await createPendingSandbox(key, POOL_FILE)).id);
  } catch (error) {
    await sweep(ids).catch(() => undefined);
    throw error;
  }
  process.env[POOL_ENV] = ids.join(',');
  return () => sweep(ids);
}

export default function globalSetup(): Promise<() => Promise<void>> {
  return runGlobalSetup(process.env);
}
