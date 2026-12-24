import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createCleanSandbox, releaseAllSandboxes, type SandboxDto } from './api/sandboxes.ts';
import { BASE_URL } from './env.ts';

// All three files live outside every path a workflow uploads, hold ids one per line, and are
// owner-only. CI withholds the reports while the marker or any pending id exists, then retries
// the release from these files.
export const POOL_FILE = '.torra/pool';
// A sandbox that failed to switch back to standard mode.
export const MARKER_FILE = '.torra/release-failed';
// A sandbox that is, or is about to be, clean and has not been confirmed released. A killed or
// timed-out run leaves its ids here, so the reports are withheld by default.
export const PENDING_FILE = '.torra/pending';

interface Files {
  mkdir: (dir: string) => void;
  append: (path: string, text: string) => void;
  read: (path: string) => string | undefined;
  write: (path: string, text: string) => void;
  remove: (path: string) => void;
}

const nodeFiles: Files = {
  mkdir: (dir) => {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
  },
  append: (path, text) => {
    appendFileSync(path, text, { mode: 0o600 });
  },
  read: (path) => {
    try {
      return readFileSync(path, 'utf8');
    } catch {
      return undefined;
    }
  },
  write: (path, text) => {
    writeFileSync(path, text, { mode: 0o600 });
  },
  remove: (path) => {
    rmSync(path, { force: true });
  },
};

export function idsIn(path: string, files: Files = nodeFiles): string[] {
  return (files.read(path) ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function recordId(path: string, id: string, files: Files = nodeFiles): void {
  files.mkdir('.torra');
  files.append(path, `${id}\n`);
}

export function addPending(id: string, files: Files = nodeFiles): void {
  recordId(PENDING_FILE, id, files);
}

export function clearPending(ids: readonly string[], files: Files = nodeFiles): void {
  const remaining = idsIn(PENDING_FILE, files).filter((id) => !ids.includes(id));
  if (remaining.length === 0) files.remove(PENDING_FILE);
  else files.write(PENDING_FILE, remaining.map((id) => `${id}\n`).join(''));
}

export function reportsWithheld(files: Files = nodeFiles): boolean {
  return files.read(MARKER_FILE) !== undefined || files.read(PENDING_FILE) !== undefined;
}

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

// The one way to switch sandboxes back to standard mode: a failure leaves the marker, and only a
// confirmed release takes the ids off the pending list.
export async function releaseAndMark(ids: readonly string[]): Promise<void> {
  await releaseOrMark(ids, () => releaseAllSandboxes(ids));
  clearPending(ids);
}

// Creates a clean sandbox, recording its id as pending (and in `extraFile`, if given) before it
// becomes clean.
export function createPendingSandbox(key: string, extraFile?: string): Promise<SandboxDto> {
  return createCleanSandbox(key, BASE_URL, fetch, (id) => {
    addPending(id);
    if (extraFile) recordId(extraFile, id);
  });
}

// Tries once more to release every id in the three files. Counts only: never names an id.
export async function retryRelease(
  files: Files = nodeFiles,
  release: (id: string) => Promise<void>,
): Promise<{ total: number; failed: number }> {
  const ids = [
    ...new Set([POOL_FILE, PENDING_FILE, MARKER_FILE].flatMap((path) => idsIn(path, files))),
  ];
  let failed = 0;
  for (const id of ids) {
    try {
      await release(id);
    } catch {
      failed++;
    }
  }
  return { total: ids.length, failed };
}
