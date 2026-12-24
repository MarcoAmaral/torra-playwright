import { appendFileSync, mkdirSync } from 'node:fs';
import { releaseAllSandboxes } from './api/sandboxes.ts';

// Both files live outside every path a workflow uploads. The marker means "a sandbox may still be
// clean": CI withholds the reports when it exists and retries the release from these files.
export const POOL_FILE = '.torra/pool';
export const MARKER_FILE = '.torra/release-failed';

interface Files {
  mkdir: (dir: string) => void;
  append: (path: string, text: string) => void;
}

const nodeFiles: Files = {
  mkdir: (dir) => {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
  },
  append: (path, text) => {
    appendFileSync(path, text, { mode: 0o600 });
  },
};

export function markReleaseFailed(ids: readonly string[], files: Files = nodeFiles): void {
  files.mkdir('.torra');
  files.append(MARKER_FILE, ids.map((id) => `${id}\n`).join(''));
}

// Runs a release. When it fails, leaves the marker (with the ids to retry) and rethrows.
export async function releaseOrMark(
  ids: readonly string[],
  release: () => Promise<void>,
  mark: (ids: readonly string[]) => void = markReleaseFailed,
): Promise<void> {
  try {
    await release();
  } catch (error) {
    mark(ids);
    throw error;
  }
}

// The one way to switch sandboxes back to standard mode: a failure leaves the marker.
export function releaseAndMark(ids: readonly string[]): Promise<void> {
  return releaseOrMark(ids, () => releaseAllSandboxes(ids));
}
