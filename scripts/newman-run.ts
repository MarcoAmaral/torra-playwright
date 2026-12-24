import { rmSync } from 'node:fs';
import newman from 'newman';
import { createCleanSandbox, releaseSandbox } from '../src/api/sandboxes.ts';
import { BASE_URL, requireCleanKey } from '../src/env.ts';
import { markReleaseFailed } from '../src/release-marker.ts';
import { newmanSession } from '../src/postman/session.ts';

// Newman gets the sandbox id as an environment variable and nothing else. The clean key stays in
// this process, which only uses it to create the sandbox.
function runNewman(sandboxId: string): Promise<{ failures: number }> {
  return new Promise((resolve, reject) => {
    newman.run(
      {
        collection: 'postman/torra.postman_collection.json',
        environment: 'postman/torra.postman_environment.json',
        envVar: [
          { key: 'baseUrl', value: BASE_URL },
          { key: 'sandboxId', value: sandboxId },
        ],
        reporters: ['cli', 'junit', 'htmlextra'],
        reporter: {
          junit: { export: 'newman/junit.xml' },
          // The sandbox id is a clean-mode credential until the sandbox is released, and it appears in
          // the sandbox response bodies, the X-Torra-Sandbox header and the sandbox cookie. These are
          // the narrowest htmlextra options that leave none of them in the report: omitResponseBodies
          // drops response bodies only, request bodies and the test results stay.
          htmlextra: {
            export: 'newman/report.html',
            omitResponseBodies: true,
            skipHeaders: ['X-Torra-Sandbox', 'Cookie', 'Set-Cookie'],
            skipEnvironmentVars: ['sandboxId'],
            skipGlobalVars: ['sandboxId'],
          },
        },
      },
      (error, summary) => {
        if (error) reject(error);
        else resolve({ failures: summary.run.failures.length });
      },
    );
  });
}

const key = requireCleanKey();
process.exitCode = await newmanSession({
  create: () => createCleanSandbox(key),
  run: runNewman,
  release: (id) => releaseSandbox(id),
  removeReports: () => {
    rmSync('newman', { recursive: true, force: true });
  },
  markFailed: (id) => {
    markReleaseFailed([id]);
  },
});
