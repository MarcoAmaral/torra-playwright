import { expect, test } from '@playwright/test';
import { checkNoRetry, rateLimitProblem } from '../../src/guards/rate-limit.js';

test(
  'rateLimitProblem is undefined when no API response was a 429',
  {
    tag: ['@regression', '@unit', '@p1', '@automated'],
  },
  () => {
    const problem = rateLimitProblem([
      { method: 'GET', url: 'https://example.test/torra/api/products', status: 200 },
    ]);
    expect(problem).toBeUndefined();
  },
);

test(
  'rateLimitProblem names the first 429 on the API',
  {
    tag: ['@regression', '@unit', '@p1', '@automated'],
  },
  () => {
    const problem = rateLimitProblem([
      { method: 'GET', url: 'https://example.test/torra/api/releases', status: 200 },
      { method: 'GET', url: 'https://example.test/torra/api/products?roast=light', status: 429 },
      { method: 'POST', url: 'https://example.test/torra/api/contact', status: 429 },
    ]);
    expect(problem).toBe(
      'Torra rate-limited this run (429 on GET /torra/api/products). Rerun after a minute; the test did not fail on its own merits.',
    );
  },
);

test(
  'rateLimitProblem ignores a 429 outside /torra/api/',
  {
    tag: ['@regression', '@unit', '@p1', '@automated'],
  },
  () => {
    const problem = rateLimitProblem([
      { method: 'GET', url: 'https://example.test/torra/img/prod-x.svg', status: 429 },
    ]);
    expect(problem).toBeUndefined();
  },
);

test(
  'checkNoRetry passes on the first attempt and throws on a retry',
  {
    tag: ['@regression', '@unit', '@p1', '@automated'],
  },
  () => {
    expect(() => checkNoRetry(0)).not.toThrow();
    expect(() => checkNoRetry(1)).toThrow(
      'This test creates a sandbox and must not retry. Put it in a file with test.describe.configure({ retries: 0 }).',
    );
  },
);
