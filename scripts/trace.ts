import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkTrace,
  collectionCaseIds,
  parseBasisIds,
  parseCases,
  renderMatrix,
  specCaseIds,
} from '../src/trace/cases.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const collectionPath = 'postman/torra.postman_collection.json';
const matrixPath = resolve(root, 'docs/traceability.md');

function read(path: string): string {
  return readFileSync(resolve(root, path), 'utf8');
}

function list(dir: string, keep: (name: string) => boolean): string[] {
  if (!existsSync(resolve(root, dir))) return [];
  return readdirSync(resolve(root, dir), { recursive: true, encoding: 'utf8' })
    .map((name) => name.replaceAll('\\', '/'))
    .filter(keep)
    .sort()
    .map((name) => `${dir}/${name}`);
}

const basisFiles = list('docs/test-basis', (name) => name.endsWith('.md'));
const caseFiles = list('docs/test-cases', (name) => name.endsWith('.md') && name !== 'README.md');
const specFiles = ['ui', 'api', 'a11y', 'visual'].flatMap((dir) =>
  list(`tests/${dir}`, (name) => name.endsWith('.spec.ts')),
);

const cases = caseFiles.flatMap((file) => parseCases(read(file), file));
const basisIds = basisFiles.flatMap((file) => parseBasisIds(read(file)));
const specs = new Map(specFiles.map((file) => [file, specCaseIds(read(file))]));
const collectionIds = existsSync(resolve(root, collectionPath))
  ? collectionCaseIds(JSON.parse(read(collectionPath)) as unknown)
  : [];

const problems = checkTrace({ cases, basisIds, specs, collectionIds });
for (const testCase of cases) {
  if (
    testCase.spec !== null &&
    testCase.spec !== collectionPath &&
    !existsSync(resolve(root, testCase.spec))
  ) {
    problems.push(`${testCase.spec} does not exist`);
  }
}

const matrix = `# Traceability matrix

Generated from docs/test-cases. Regenerate it with npm run trace:update.

${renderMatrix(cases)}
`;

if (process.argv.includes('--update')) {
  writeFileSync(matrixPath, matrix);
} else if (!existsSync(matrixPath) || readFileSync(matrixPath, 'utf8') !== matrix) {
  problems.push('docs/traceability.md is out of date. Run npm run trace:update.');
}

if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
console.log(`Traceability: ${cases.length} cases, all traced.`);
