import { expect, test } from '@playwright/test';
import {
  MARKER_FILE,
  PENDING_FILE,
  POOL_FILE,
  addPending,
  clearPending,
  markReleaseFailed,
  releaseOrMark,
  reportsWithheld,
  retryRelease,
} from '../../src/release-marker.js';

test(
  'markReleaseFailed appends the ids to the marker file',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const calls: string[] = [];
    const files = {
      ...memoryFiles().files,
      mkdir: (dir: string) => calls.push(`mkdir ${dir}`),
      append: (path: string, text: string) => calls.push(`append ${path} ${JSON.stringify(text)}`),
    };

    markReleaseFailed(['a', 'b'], files);

    expect(MARKER_FILE).toBe('.torra/release-failed');
    expect(calls).toEqual(['mkdir .torra', 'append .torra/release-failed "a\\nb\\n"']);
  },
);

test(
  'releaseOrMark marks the ids and rethrows when the release fails',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const marked: string[][] = [];

    await expect(
      releaseOrMark(
        ['a'],
        () => Promise.reject(new Error('could not be switched back')),
        (ids) => marked.push([...ids]),
      ),
    ).rejects.toThrow('could not be switched back');

    expect(marked).toEqual([['a']]);
  },
);

test(
  'releaseOrMark leaves no marker when the release works',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const marked: string[][] = [];

    await releaseOrMark(
      ['a'],
      () => Promise.resolve(),
      (ids) => marked.push([...ids]),
    );

    expect(marked).toEqual([]);
  },
);

function memoryFiles(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  return {
    store,
    files: {
      mkdir: () => undefined,
      append: (path: string, text: string) => store.set(path, (store.get(path) ?? '') + text),
      read: (path: string) => store.get(path),
      write: (path: string, text: string) => store.set(path, text),
      remove: (path: string) => store.delete(path),
    },
  };
}

test(
  'a pending id withholds the reports until its release is confirmed',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const { files } = memoryFiles();

    expect(reportsWithheld(files)).toBe(false);
    addPending('a', files);
    addPending('b', files);
    expect(reportsWithheld(files)).toBe(true);

    clearPending(['a'], files);
    expect(files.read(PENDING_FILE)).toBe('b\n');
    expect(reportsWithheld(files)).toBe(true);

    clearPending(['b'], files);
    expect(files.read(PENDING_FILE)).toBeUndefined();
    expect(reportsWithheld(files)).toBe(false);
  },
);

test(
  'the release-failed marker withholds the reports too',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const { files } = memoryFiles({ [MARKER_FILE]: 'a\n' });

    expect(reportsWithheld(files)).toBe(true);
  },
);

test(
  'retryRelease releases every id in the pool, pending and marker files once',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { files } = memoryFiles({
      [POOL_FILE]: 'a\nb\n',
      [PENDING_FILE]: 'b\nc\n',
      [MARKER_FILE]: 'd\n',
    });
    const released: string[] = [];

    const result = await retryRelease(files, (id) => {
      released.push(id);
      return id === 'c' ? Promise.reject(new Error('HTTP 500')) : Promise.resolve();
    });

    expect(released.sort()).toEqual(['a', 'b', 'c', 'd']);
    expect(result).toEqual({ total: 4, failed: 1 });
  },
);
