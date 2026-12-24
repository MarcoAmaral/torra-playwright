import { existsSync, readFileSync } from 'node:fs';
import { releaseSandbox } from '../src/api/sandboxes.ts';
import { MARKER_FILE, POOL_FILE } from '../src/release-marker.ts';

// Last CI step after a failed release: tries once more to switch every sandbox this run made back
// to standard mode. It needs no key, and prints counts only, never an id.
function idsIn(path: string): string[] {
  return existsSync(path)
    ? readFileSync(path, 'utf8')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    : [];
}

const ids = [...new Set([...idsIn(POOL_FILE), ...idsIn(MARKER_FILE)])];
let failed = 0;
for (const id of ids) {
  try {
    await releaseSandbox(id);
  } catch {
    failed++;
  }
}

console.log(
  `Retried the release of ${ids.length} sandboxes: ${ids.length - failed} switched back, ${failed} still clean.`,
);
console.log(
  '::error::A sandbox could not be switched back to standard mode on the first try, so the reports were withheld. ' +
    (failed > 0 ? 'A sandbox may still be clean: check it by hand.' : 'The retry worked.'),
);
process.exitCode = 1;
