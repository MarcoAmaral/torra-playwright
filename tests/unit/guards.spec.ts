import { expect, test } from '@playwright/test';
import {
  challengeProblem,
  checkNoRetry,
  rateLimitProblem,
  recordResponses,
  type SeenResponse,
} from '../../src/guards/rate-limit.js';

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

test(
  'recordResponses records method, url and status and returns the same response',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const reply = {
      url: () => 'https://example.test/torra/api/products',
      status: () => 429,
      headers: () => ({ 'x-vercel-mitigated': 'challenge' }),
    };
    const fetchArgs: unknown[] = [];
    const context = {
      get: () => Promise.resolve(reply),
      post: () => Promise.resolve(reply),
      fetch: (url: string, options: object) => {
        fetchArgs.push([url, options]);
        return Promise.resolve(reply);
      },
      dispose: () => Promise.resolve('disposed'),
    };
    const seen: SeenResponse[] = [];
    const wrapped = recordResponses(context, seen);

    const got = await wrapped.get();
    const posted = await wrapped.post();
    const fetched = await wrapped.fetch('/x', { method: 'PUT' });

    expect(got).toBe(reply);
    expect(posted).toBe(reply);
    expect(fetched).toBe(reply);
    expect(fetchArgs).toEqual([['/x', { method: 'PUT' }]]);
    expect(await wrapped.dispose()).toBe('disposed');
    expect(seen).toEqual([
      {
        method: 'GET',
        url: 'https://example.test/torra/api/products',
        status: 429,
        mitigated: 'challenge',
      },
      {
        method: 'POST',
        url: 'https://example.test/torra/api/products',
        status: 429,
        mitigated: 'challenge',
      },
      {
        method: 'PUT',
        url: 'https://example.test/torra/api/products',
        status: 429,
        mitigated: 'challenge',
      },
    ]);
  },
);

test(
  'challengeProblem is undefined when no response carries x-vercel-mitigated',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const problem = challengeProblem([
      { method: 'GET', url: 'https://example.test/torra/api/products', status: 200 },
      { method: 'GET', url: 'https://example.test/torra/api/products', status: 429 },
    ]);
    expect(problem).toBeUndefined();
  },
);

test(
  'challengeProblem names the status and header value without a URL',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const problem = challengeProblem([
      { method: 'GET', url: 'https://example.test/torra/api/sandbox', status: 200 },
      {
        method: 'GET',
        url: 'https://example.test/torra/api/sandbox?id=secret',
        status: 403,
        mitigated: 'challenge',
      },
    ]);
    expect(problem).toBe(
      'The hosting platform challenged this run (403, x-vercel-mitigated: challenge); requests are being blocked before they reach Torra.',
    );
  },
);
