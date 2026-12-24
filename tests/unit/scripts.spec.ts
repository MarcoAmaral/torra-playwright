import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, test } from '@playwright/test';

// Runs a script under plain node, as CI does, with no key and an empty working directory. Loading
// the whole module graph is what is under test, and nothing here reaches the network.
function runScript(script: string): string {
  const env = { ...process.env };
  delete env.TORRA_CLEAN_KEY;
  const result = spawnSync(process.execPath, [resolve(script)], {
    env,
    cwd: mkdtempSync(join(tmpdir(), 'torra-script-')),
    encoding: 'utf8',
  });
  expect(result.status, 'exit status').not.toBe(0);
  return `${result.stdout}${result.stderr}`;
}

test(
  'newman-run loads under plain node and asks for the clean key',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const output = runScript('scripts/newman-run.ts');

    expect(output).toContain("Set TORRA_CLEAN_KEY to Torra's clean-mode key.");
    expect(output).not.toContain('ERR_MODULE_NOT_FOUND');
  },
);

// This script needs no key, so with no pool or marker file it has no sandbox to retry.
test(
  'release-pool loads under plain node and finds nothing to retry',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const output = runScript('scripts/release-pool.ts');

    expect(output).toContain('Retried the release of 0 sandboxes');
    expect(output).not.toContain('ERR_MODULE_NOT_FOUND');
  },
);
