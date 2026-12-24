import type { Page } from '@playwright/test';
import { ContactPage, type ContactField } from '../../src/pages/ContactPage.js';
import { expect, test } from '../../src/fixtures.js';

const valid = {
  Name: 'Ana Souza',
  Email: 'ana@example.com',
  Subject: 'Wholesale',
  Message: 'Do you sell 5 kg bags?',
};
const fields: ContactField[] = ['Name', 'Email', 'Subject', 'Message'];

function countContactPosts(page: Page): () => number {
  let count = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === '/torra/api/contact') {
      count += 1;
    }
  });
  return () => count;
}

test(
  'TC-TORRA-070 the form has labelled fields',
  { tag: ['@smoke', '@e2e', '@p1', '@automated', '@contact'] },
  async ({ page }) => {
    const contact = new ContactPage(page);

    await contact.goto('/contact');

    await expect(contact.heading).toBeVisible();
    for (const label of fields) {
      await expect(contact.field(label), label).toBeVisible();
    }
    await expect(contact.hint).toBeVisible();
    await expect(contact.sendButton).toHaveText('Send message');
  },
);

test(
  'TC-TORRA-071 a valid message is sent',
  { tag: ['@smoke', '@e2e', '@p0', '@automated', '@contact'] },
  async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto('/contact');
    await contact.fill(valid);

    await contact.send();

    await expect(contact.status).toHaveText('Thanks, Ana Souza. Your message is in.');
    for (const label of fields) {
      await expect(contact.field(label), label).toHaveValue('');
    }
  },
);

test(
  'TC-TORRA-072 an empty form shows every error and sends nothing',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@contact'] },
  async ({ page }) => {
    const contact = new ContactPage(page);
    const posts = countContactPosts(page);
    await contact.goto('/contact');

    await contact.send();

    for (const label of fields) {
      await expect(contact.error(label), label).toBeVisible();
      await expect(contact.field(label), label).toHaveAccessibleDescription(
        new RegExp(contact.errorText(label)),
      );
    }
    await expect(contact.field('Name')).toBeFocused();
    expect(posts()).toBe(0);
  },
);

test(
  'TC-TORRA-073 whitespace-only fields count as empty',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@contact'] },
  async ({ page }) => {
    const contact = new ContactPage(page);
    const posts = countContactPosts(page);
    await contact.goto('/contact');
    await contact.fill({ Name: '   ', Email: '   ', Subject: '   ', Message: '   ' });

    await contact.send();

    for (const label of fields) {
      await expect(contact.error(label), label).toBeVisible();
    }
    expect(posts()).toBe(0);
  },
);

for (const email of ['ana', 'ana@', '@example.com']) {
  test(
    `TC-TORRA-074 malformed email is refused: ${email}`,
    { tag: ['@regression', '@e2e', '@p1', '@automated', '@contact'] },
    async ({ page }) => {
      const contact = new ContactPage(page);
      const posts = countContactPosts(page);
      await contact.goto('/contact');
      await contact.fill({ ...valid, Email: email });

      await contact.send();

      await expect(contact.error('Email')).toBeVisible();
      expect(posts()).toBe(0);
    },
  );
}

test(
  'TC-TORRA-075 the message stops at 2000 characters',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@contact'] },
  async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto('/contact');
    await contact.fill({ Message: 'a'.repeat(1999) });

    await contact.type('Message', 'b');
    await expect(contact.field('Message')).toHaveValue(`${'a'.repeat(1999)}b`);

    await contact.type('Message', 'c');
    await expect(contact.field('Message')).toHaveValue(`${'a'.repeat(1999)}b`);
  },
);

test(
  'TC-TORRA-076 a double click sends one message',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@contact'] },
  async ({ page }) => {
    const contact = new ContactPage(page);
    const posts = countContactPosts(page);
    await contact.goto('/contact');
    await contact.fill(valid);

    await contact.sendTwice();

    await expect(contact.status).toHaveText('Thanks, Ana Souza. Your message is in.');
    expect(posts()).toBe(1);
  },
);

test(
  'TC-TORRA-077 an API error is shown and the form kept',
  { tag: ['@regression', '@integration', '@p2', '@automated', '@contact'] },
  async ({ page }) => {
    const contact = new ContactPage(page);
    await page.route('**/torra/api/contact', (route) =>
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: { code: 'validation_failed', message: 'Subject is too long.' },
        }),
      }),
    );
    await contact.goto('/contact');
    await contact.fill(valid);

    await contact.send();

    await expect(contact.main.getByText('Subject is too long.')).toBeVisible();
    for (const label of fields) {
      await expect(contact.field(label), label).toHaveValue(valid[label]);
    }
  },
);

test(
  'TC-TORRA-078 Send waits while the message is on its way',
  { tag: ['@regression', '@e2e', '@p3', '@automated', '@contact'] },
  async ({ page }) => {
    const contact = new ContactPage(page);
    let release!: () => void;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route('**/torra/api/contact', async (route) => {
      await held;
      await route.fallback();
    });
    await contact.goto('/contact');
    await contact.fill(valid);

    await contact.send();

    await expect(contact.sendButton).toHaveText('Sending…');
    await expect(contact.sendButton).toBeDisabled();
    release();
    await expect(contact.status).toHaveText('Thanks, Ana Souza. Your message is in.');
  },
);
