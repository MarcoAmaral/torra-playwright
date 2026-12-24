import { releaseAndMark, retryRelease } from '../src/release-marker.ts';

// Last CI step after a run that left a sandbox pending or unreleased: tries once more to switch
// every sandbox this run made back to standard mode. It needs no key, and prints counts only.
const { total, failed } = await retryRelease(undefined, (id) => releaseAndMark([id]));

console.log(
  `Retried the release of ${total} sandboxes: ${total - failed} switched back, ${failed} still clean.`,
);
const outcome =
  total === 0
    ? 'The files held no ids, so nothing could be verified: check by hand.'
    : failed > 0
      ? 'A sandbox may still be clean: check it by hand.'
      : 'The retry worked.';
console.log(
  `::error::A sandbox was not confirmed switched back to standard mode, so the reports were withheld. ${outcome}`,
);
process.exitCode = 1;
