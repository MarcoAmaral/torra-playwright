import { ApiDocsPage, type ApiDocsSection } from '../../src/pages/ApiDocsPage.js';
import { expect, test } from '../../src/fixtures.js';

test(
  'TC-TORRA-100 the docs page links Swagger, OpenAPI and Postman',
  { tag: ['@smoke', '@e2e', '@p1', '@automated', '@docs'] },
  async ({ page }) => {
    const docs = new ApiDocsPage(page);

    await docs.goto('/api-docs');

    await expect(docs.heading).toBeVisible();
    await expect(docs.swaggerLink).toHaveAttribute('href', '/torra/api/docs');
    await expect(docs.openApiLink).toHaveAttribute('href', '/torra/api/openapi.json');
    await expect(docs.postmanLink).toHaveAttribute('href', '/torra/api/postman-collection.json');
    await expect(docs.postmanLink).toHaveAttribute('download');
  },
);

test(
  'TC-TORRA-101 the Postman download is a v2.1 collection',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@docs'] },
  async ({ page }) => {
    const docs = new ApiDocsPage(page);
    await docs.goto('/api-docs');

    const collection = JSON.parse(await docs.downloadPostman()) as {
      info: { name: string; schema: string };
    };

    expect(collection.info.name).toBe('Torra API');
    expect(collection.info.schema).toBe(
      'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    );
  },
);

test(
  'TC-TORRA-102 the docs page explains sandbox, release, limit and reset',
  { tag: ['@regression', '@e2e', '@p3', '@automated', '@docs'] },
  async ({ page }) => {
    const docs = new ApiDocsPage(page);
    const sections: ApiDocsSection[] = ['Your sandbox', 'Release', 'Rate limit', 'Start over'];

    await docs.goto('/api-docs');

    for (const name of sections) {
      await expect(docs.section(name), name).toBeVisible();
    }
  },
);

test(
  'TC-TORRA-103 Swagger UI opens',
  { tag: ['@regression', '@e2e', '@p3', '@automated', '@docs'] },
  async ({ page }) => {
    const docs = new ApiDocsPage(page);
    await docs.goto('/api-docs');

    await docs.openSwagger();

    await expect(page).toHaveURL(/\/torra\/api\/docs\/?$/);
    await expect(page.getByRole('heading', { name: /Torra API/ })).toBeVisible();
  },
);
