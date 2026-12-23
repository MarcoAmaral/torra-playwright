import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { torraUrl } from '../src/env.ts';
import { collectionDrift } from '../src/postman/collection.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const specPath = resolve(root, 'openapi/openapi.json');
const typesPath = resolve(root, 'src/api/schema.d.ts');
const url = torraUrl('/torra/api/openapi.json');
const collectionPath = resolve(root, 'postman/torra.postman_collection.json');
const collectionUrl = torraUrl('/torra/api/postman-collection.json');
const maxLines = 20;

async function fetchLive(url: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch (error) {
    console.error(`Could not fetch ${url}: ${String(error)}`);
    process.exit(1);
  }
  if (response.status !== 200) {
    console.error(`Could not fetch ${url}: HTTP ${response.status}`);
    process.exit(1);
  }
  return (await response.json()) as unknown;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function diffPaths(a: unknown, b: unknown, path: string, out: string[]): void {
  if (isDeepStrictEqual(a, b)) return;
  if (isObject(a) && isObject(b)) {
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      diffPaths(a[key], b[key], path ? `${path}.${key}` : key, out);
    }
    return;
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
    a.forEach((item, i) => {
      diffPaths(item, b[i], `${path}[${i}]`, out);
    });
    return;
  }
  out.push(path || '(root)');
}

if (process.argv.includes('--update')) {
  const live = await fetchLive(url);
  mkdirSync(dirname(specPath), { recursive: true });
  mkdirSync(dirname(typesPath), { recursive: true });
  writeFileSync(specPath, `${JSON.stringify(live, null, 2)}\n`);
  execFileSync(
    process.execPath,
    [
      resolve(root, 'node_modules/openapi-typescript/bin/cli.js'),
      'openapi/openapi.json',
      '-o',
      'src/api/schema.d.ts',
    ],
    { cwd: root, stdio: 'inherit' },
  );
  console.log(`Updated openapi/openapi.json from ${url} and regenerated src/api/schema.d.ts.`);
  console.log(
    'postman/torra.postman_collection.json is edited by hand (it holds the tests), so it was not touched.',
  );
} else {
  const live = await fetchLive(url);
  const local: unknown = JSON.parse(readFileSync(specPath, 'utf8'));
  const differences: string[] = [];
  diffPaths(local, live, '', differences);
  if (differences.length > 0) {
    console.error("Torra's OpenAPI changed. Run npm run contract:update and update the suite.");
    for (const line of differences.slice(0, maxLines)) console.error(line);
    if (differences.length > maxLines) console.error(`…and ${differences.length - maxLines} more`);
  }

  const liveCollection = await fetchLive(collectionUrl);
  const localCollection: unknown = JSON.parse(readFileSync(collectionPath, 'utf8'));
  const drift = collectionDrift(localCollection, liveCollection);
  if (drift.length > 0) {
    console.error(
      'Update postman/torra.postman_collection.json by hand and add a test for each change.',
    );
    for (const line of drift) console.error(line);
  }

  if (differences.length > 0 || drift.length > 0) process.exit(1);
  console.log('OpenAPI copy and Postman collection match the live files.');
}
