import { POOL_ENV, createCleanSandbox } from './api/sandboxes.js';
import { requireCleanKey } from './env.js';

const POOL_SIZE = 3;

export default async function globalSetup(): Promise<void> {
  if (process.env.TORRA_SKIP_POOL === '1') return;

  const key = requireCleanKey();
  const ids: string[] = [];
  for (let i = 0; i < POOL_SIZE; i++) ids.push((await createCleanSandbox(key)).id);
  process.env[POOL_ENV] = ids.join(',');
}
