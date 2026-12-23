import newman from 'newman';
import { createCleanSandbox, releaseSandbox } from '../src/api/sandboxes.ts';
import { BASE_URL, requireCleanKey } from '../src/env.ts';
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
          htmlextra: { export: 'newman/report.html' },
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
});
