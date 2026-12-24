import { expect, test } from '@playwright/test';
import { errorCode } from '../../src/api/error-code.js';

test(
  'errorCode returns only the error code of an error body',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const response = {
      json: () => Promise.resolve({ error: { code: 'sandbox_expired', message: 'x' } }),
    };

    expect(await errorCode(response)).toBe('sandbox_expired');
  },
);

test(
  'errorCode is undefined when the body has no error code or is not JSON',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const empty = { json: () => Promise.resolve({ id: 'secret' }) };
    const html = { json: () => Promise.reject(new SyntaxError('Unexpected token <')) };

    expect(await errorCode(empty)).toBeUndefined();
    expect(await errorCode(html)).toBeUndefined();
  },
);
