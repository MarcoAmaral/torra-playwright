import {
  appendFileSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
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
// Every id the run created, never cleared during the run. Global teardown releases all of them as
// a last sweep, after the workers have exited, so a late test body cannot make one clean again.
export const CREATED_FILE = '.torra/created';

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
  // Written to a temporary file and renamed, so a crash cannot leave a truncated list.
  write: (path, text) => {
    const temporary = `${path}.tmp`;
    writeFileSync(temporary, text, { mode: 0o600 });
    renameSync(temporary, path);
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

// Records an id the run created: pending (until its release is confirmed) and created (for the sweep).
export function trackCreated(id: string, files: Files = nodeFiles): void {
  addPending(id, files);
  recordId(CREATED_FILE, id, files);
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
export async function releaseAndMark(
  ids: readonly string[],
  release: (ids: readonly string[]) => Promise<void> = releaseAllSandboxes,
  files: Files = nodeFiles,
): Promise<void> {
  await releaseOrMark(
    ids,
    () => release(ids),
    (failed) => markReleaseFailed(failed, files),
  );
  clearPending(ids, files);
}

// Global teardown's last sweep: releases everything the run created, plus `extraIds`. Only a
// successful sweep removes the created and pending files; a failure writes the marker.
export async function sweepCreated(
  extraIds: readonly string[] = [],
  release: (ids: readonly string[]) => Promise<void> = releaseAllSandboxes,
  files: Files = nodeFiles,
): Promise<void> {
  const ids = [...new Set([...idsIn(CREATED_FILE, files), ...extraIds])];
  if (ids.length > 0) await releaseAndMark(ids, release, files);
  files.remove(CREATED_FILE);
}

// Runs `create`, which reports the new id before the sandbox becomes clean. If it then fails, the
// sandbox may already be clean, so release it before rethrowing.
export async function createTracked(
  create: (onCreated: (id: string) => void) => Promise<SandboxDto>,
  release: (ids: readonly string[]) => Promise<void>,
  files: Files,
  extraFile?: string,
): Promise<SandboxDto> {
  let created: string | undefined;
  try {
    return await create((id) => {
      created = id;
      trackCreated(id, files);
      if (extraFile) recordId(extraFile, id, files);
    });
  } catch (error) {
    if (created) await release([created]).catch(() => undefined);
    throw error;
  }
}

// Creates a clean sandbox, recording its id as pending and created (and in `extraFile`, if given)
// before it becomes clean.
export function createPendingSandbox(key: string, extraFile?: string): Promise<SandboxDto> {
  return createTracked(
    (onCreated) => createCleanSandbox(key, BASE_URL, fetch, onCreated),
    (ids) => releaseAndMark(ids),
    nodeFiles,
    extraFile,
  );
}

// Tries once more to release every id in the four files. Counts only: never names an id.
export async function retryRelease(
  files: Files = nodeFiles,
  release: (id: string) => Promise<void>,
): Promise<{ total: number; failed: number }> {
  const ids = [
    ...new Set(
      [POOL_FILE, PENDING_FILE, MARKER_FILE, CREATED_FILE].flatMap((path) => idsIn(path, files)),
    ),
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
