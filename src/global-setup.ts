import { POOL_ENV } from './api/sandboxes.js';
import { requireCleanKey } from './env.js';
import { POOL_FILE, createPendingSandbox, releaseAndMark } from './release-marker.js';

const POOL_SIZE = 3;

// The returned function is Playwright's global teardown.
export default async function globalSetup(): Promise<(() => Promise<void>) | undefined> {
  if (process.env.TORRA_SKIP_POOL === '1') return undefined;

  const key = requireCleanKey();
  const ids: string[] = [];
  try {
    for (let i = 0; i < POOL_SIZE; i++) ids.push((await createPendingSandbox(key, POOL_FILE)).id);
  } catch (error) {
    await releaseAndMark(ids).catch(() => undefined);
    throw error;
  }
  process.env[POOL_ENV] = ids.join(',');
  return () => releaseAndMark(ids);
}
