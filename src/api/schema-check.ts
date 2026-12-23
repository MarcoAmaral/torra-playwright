import { readFileSync } from 'node:fs';
import { Ajv } from 'ajv';
import addFormats from 'ajv-formats';
import type { components } from './schema.js';

export type SchemaName = keyof components['schemas'];

const ID = 'openapi';
let ajv: Ajv | undefined;

function validator(): Ajv {
  if (!ajv) {
    const document = JSON.parse(
      readFileSync(new URL('../../openapi/openapi.json', import.meta.url), 'utf8'),
    ) as object;
    ajv = new Ajv({ strict: false, allErrors: false });
    addFormats.default(ajv);
    ajv.addSchema(document, ID);
  }
  return ajv;
}

export function expectSchema(body: unknown, name: SchemaName): void {
  const validate = validator().getSchema(`${ID}#/components/schemas/${name}`);
  if (!validate) throw new Error(`No schema named ${name} in openapi/openapi.json`);
  if (validate(body)) return;
  const [error] = validate.errors ?? [];
  throw new Error(
    `Response does not match ${name}: ${error?.instancePath ?? ''} ${error?.message ?? 'is invalid'}`,
  );
}
