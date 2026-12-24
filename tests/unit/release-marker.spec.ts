import { expect, test } from '@playwright/test';
import { MARKER_FILE, markReleaseFailed, releaseOrMark } from '../../src/release-marker.js';

test(
  'markReleaseFailed appends the ids to the marker file',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const calls: string[] = [];
    const files = {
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
