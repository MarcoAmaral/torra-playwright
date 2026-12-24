import type { SandboxDto } from '../api/sandboxes.js';

interface Deps {
  create: () => Promise<SandboxDto>;
  run: (sandboxId: string) => Promise<{ failures: number }>;
  release: (id: string) => Promise<void>;
  removeReports: () => void;
  markFailed: (id: string) => void;
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// Runs Newman in one clean sandbox and always switches it back to standard. Newman gets the
// sandbox id and nothing else, so no report it writes can hold the clean key. Returns the exit code.
export async function newmanSession(deps: Deps): Promise<number> {
  const sandbox = await deps.create();
  let exitCode = 0;
  try {
    const { failures } = await deps.run(sandbox.id);
    if (failures > 0) exitCode = 1;
  } catch (error) {
    console.error(`Newman did not finish: ${describe(error)}`);
    exitCode = 1;
  }
  try {
    await deps.release(sandbox.id);
  } catch (error) {
    console.error(describe(error));
    // The sandbox may still be clean, and the reports are uploaded: do not leave anything that names it.
    deps.removeReports();
    // CI withholds every report while this marker exists, and retries the release.
    deps.markFailed(sandbox.id);
    console.error(
      'The Newman reports were withheld because the sandbox could not be switched back.',
    );
    exitCode = 1;
  }
  return exitCode;
}
