import { expect, test } from '@playwright/test';
import { collectionDrift, requestKeys } from '../../src/postman/collection.js';

function request(method: string, path: string[]) {
  return { name: `${method} ${path.join('/')}`, request: { method, url: { path } } };
}

const collection = {
  item: [
    { name: 'products', item: [request('GET', ['torra', 'api', 'products', ':id'])] },
    { name: 'contact', item: [request('POST', ['torra', 'api', 'contact'])] },
  ],
};

test(
  'requestKeys lists method and path of every request',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    expect(requestKeys(collection)).toEqual([
      'GET /torra/api/products/:id',
      'POST /torra/api/contact',
    ]);
  },
);

test(
  'collectionDrift is empty for the same requests in another order',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const reordered = { item: [...collection.item].reverse() };

    expect(collectionDrift(collection, reordered)).toEqual([]);
  },
);

test(
  'collectionDrift names an added and a removed request',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const live = {
      item: [
        { name: 'products', item: [request('GET', ['torra', 'api', 'products', ':id'])] },
        { name: 'health', item: [request('GET', ['torra', 'api', 'health'])] },
      ],
    };

    expect(collectionDrift(collection, live)).toEqual([
      "Torra's Postman collection adds GET /torra/api/health",
      "Torra's Postman collection no longer has POST /torra/api/contact",
    ]);
  },
);
