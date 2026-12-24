import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';
import { POOL_ENV, createCleanSandbox, releaseAllSandboxes } from './api/sandboxes.js';
import { requireCleanKey } from './env.js';
import { POOL_FILE, releaseOrMark } from './release-marker.js';

const POOL_SIZE = 3;

// The returned function is Playwright's global teardown.
export default async function globalSetup(): Promise<(() => Promise<void>) | undefined> {
  if (process.env.TORRA_SKIP_POOL === '1') return undefined;

  const key = requireCleanKey();
  const ids: string[] = [];
  try {
    for (let i = 0; i < POOL_SIZE; i++) ids.push((await createCleanSandbox(key)).id);
  } catch (error) {
    await releaseOrMark(ids, () => releaseAllSandboxes(ids)).catch(() => undefined);
    throw error;
  }
  // A CI step that runs after the tests can retry the release from this file. It is never printed.
  mkdirSync('.torra', { recursive: true, mode: 0o700 });
  writeFileSync(POOL_FILE, `${ids.join('\n')}\n`, { mode: 0o600 });
  chmodSync(POOL_FILE, 0o600);
  process.env[POOL_ENV] = ids.join(',');
  return () => releaseOrMark(ids, () => releaseAllSandboxes(ids));
}
