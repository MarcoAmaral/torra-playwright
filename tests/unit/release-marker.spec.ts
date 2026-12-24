import { expect, test } from '@playwright/test';
import { releaseAllSandboxes } from '../../src/api/sandboxes.js';
import { runGlobalSetup } from '../../src/global-setup.js';
import {
  MARKER_FILE,
  PENDING_FILE,
  POOL_FILE,
  markReleaseFailed,
  releaseOrMark,
  CREATED_FILE,
  createTracked,
  releaseAndMark,
  sweepCreated,
  trackCreated,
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
  'releaseAndMark clears pending only after a confirmed release',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { files } = memoryFiles();
    trackCreated('a', files);
    trackCreated('b', files);

    await releaseAndMark(['a'], () => Promise.resolve(), files);

    expect(files.read(PENDING_FILE)).toBe('b\n');
    expect(files.read(MARKER_FILE)).toBeUndefined();
    expect(files.read(CREATED_FILE)).toBe('a\nb\n');
  },
);

test(
  'releaseAndMark keeps pending and writes the marker when the release fails',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { files } = memoryFiles();
    trackCreated('a', files);

    await expect(
      releaseAndMark(['a'], () => Promise.reject(new Error('HTTP 500')), files),
    ).rejects.toThrow('HTTP 500');

    expect(files.read(PENDING_FILE)).toBe('a\n');
    expect(files.read(MARKER_FILE)).toBe('a\n');
  },
);

test(
  'sweepCreated releases every created id plus the extras, then removes the files',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { files } = memoryFiles();
    trackCreated('a', files);
    trackCreated('b', files);
    // A late test body made 'a' clean again after its own release was confirmed.
    await releaseAndMark(['a'], () => Promise.resolve(), files);
    const released: string[][] = [];

    await sweepCreated(
      ['b', 'pool'],
      (ids) => {
        released.push([...ids]);
        return Promise.resolve();
      },
      files,
    );

    expect(released).toEqual([['a', 'b', 'pool']]);
    expect(files.read(CREATED_FILE)).toBeUndefined();
    expect(files.read(PENDING_FILE)).toBeUndefined();
    expect(files.read(MARKER_FILE)).toBeUndefined();
  },
);

test(
  'sweepCreated keeps the files and writes the marker when the release fails',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { files } = memoryFiles();
    trackCreated('a', files);

    await expect(
      sweepCreated([], () => Promise.reject(new Error('HTTP 500')), files),
    ).rejects.toThrow('HTTP 500');

    expect(files.read(CREATED_FILE)).toBe('a\n');
    expect(files.read(PENDING_FILE)).toBe('a\n');
    expect(files.read(MARKER_FILE)).toBe('a\n');
  },
);

test(
  'createTracked records the id before it can become clean and releases it when the create fails',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { files } = memoryFiles();
    const released: string[][] = [];

    await expect(
      createTracked(
        (onCreated) => {
          onCreated('a');
          expect(files.read(PENDING_FILE)).toBe('a\n');
          return Promise.reject(new Error('Switching the sandbox to clean mode failed'));
        },
        (ids) => {
          released.push([...ids]);
          return Promise.resolve();
        },
        files,
        POOL_FILE,
      ),
    ).rejects.toThrow('to clean mode failed');

    expect(released).toEqual([['a']]);
    expect(files.read(CREATED_FILE)).toBe('a\n');
    expect(files.read(POOL_FILE)).toBe('a\n');
  },
);

test(
  'retryRelease releases every id in the pool, pending, marker and created files once',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { files } = memoryFiles({
      [POOL_FILE]: 'a\nb\n',
      [PENDING_FILE]: 'b\nc\n',
      [MARKER_FILE]: 'd\n',
      [CREATED_FILE]: 'e\na\n',
    });
    const released: string[] = [];

    const result = await retryRelease(files, (id) => {
      released.push(id);
      return id === 'c' ? Promise.reject(new Error('HTTP 500')) : Promise.resolve();
    });

    expect(released.sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(result).toEqual({ total: 5, failed: 1 });
  },
);

const BASE = 'https://example.test';

function replyWith(status: number, text: string) {
  return (() => Promise.resolve(new Response(text, { status }))) as unknown as typeof fetch;
}

test(
  'sweepCreated treats an expired sandbox (401 sandbox_expired) as released',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { files } = memoryFiles();
    trackCreated('a', files);
    const fetchFn = replyWith(401, JSON.stringify({ error: { code: 'sandbox_expired' } }));

    await sweepCreated([], (ids) => releaseAllSandboxes(ids, BASE, fetchFn), files);

    expect(files.read(CREATED_FILE)).toBeUndefined();
    expect(files.read(PENDING_FILE)).toBeUndefined();
    expect(files.read(MARKER_FILE)).toBeUndefined();
  },
);

for (const [name, status, text] of [
  ['a 401 sandbox_required', 401, JSON.stringify({ error: { code: 'sandbox_required' } })],
  ['a 401 with a body that is not JSON', 401, '<html>challenge</html>'],
  ['a 404', 404, 'Not Found'],
] as const) {
  test(
    `sweepCreated keeps the files and writes the marker on ${name}`,
    { tag: ['@regression', '@unit', '@p1', '@automated'] },
    async () => {
      const { files } = memoryFiles();
      trackCreated('a', files);
      const fetchFn = replyWith(status, text);

      await expect(
        sweepCreated([], (ids) => releaseAllSandboxes(ids, BASE, fetchFn), files),
      ).rejects.toThrow('could not be switched back');

      expect(files.read(CREATED_FILE)).toBe('a\n');
      expect(files.read(PENDING_FILE)).toBe('a\n');
      expect(files.read(MARKER_FILE)).toBe('a\n');
    },
  );
}

test(
  'with TORRA_SKIP_POOL the teardown still sweeps, but releases none of the supplied pool',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const swept: (readonly string[])[] = [];

    const teardown = await runGlobalSetup(
      { TORRA_SKIP_POOL: '1', TORRA_POOL: 'supplied-1,supplied-2' },
      (extraIds) => {
        swept.push(extraIds);
        return Promise.resolve();
      },
    );
    await teardown();

    expect(swept).toEqual([[]]);
  },
);
