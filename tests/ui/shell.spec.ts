import { ShellPage } from '../../src/pages/ShellPage.js';
import { expect, test } from '../../src/fixtures.js';

test(
  'TC-TORRA-001 the site root redirects to Torra and the shell shows its landmarks',
  { tag: ['@smoke', '@e2e', '@p0', '@automated', '@shell'] },
  async ({ page }) => {
    // goto-ok: the redirect from the site root is what this test checks
    await page.goto('/');
    const shell = new ShellPage(page);

    await expect(page).toHaveURL(/\/torra\/?$/);
    await expect(shell.logo).toBeVisible();
    await expect(shell.nav).toBeVisible();
    for (const name of ['Shop', 'Contact', 'API']) {
      await expect(shell.nav.getByRole('link', { name, exact: true })).toBeVisible();
    }
    await expect(shell.main).toBeVisible();
    await expect(shell.footer).toBeVisible();
  },
);

test(
  'TC-TORRA-002 the release picker shows v1.0 and the cart is empty',
  { tag: ['@smoke', '@e2e', '@p0', '@automated', '@shell'] },
  async ({ page }) => {
    const shell = new ShellPage(page);

    await shell.goto('/');

    await expect(shell.releasePicker).toHaveValue('v1.0');
    await expect(shell.releasePicker.getByRole('option', { selected: true })).toHaveText(
      'v1.0 · catalogue',
    );
    await expect(shell.cart).toHaveAccessibleName('Cart, 0 items');
  },
);

const destinations = [
  { name: 'Shop', path: /\/torra\/shop$/, heading: 'Shop' },
  { name: 'Contact', path: /\/torra\/contact$/, heading: 'Contact the roastery' },
  { name: 'API', path: /\/torra\/api-docs$/, heading: 'API docs' },
] as const;

for (const { name, path, heading } of destinations) {
  test(
    `TC-TORRA-003 navigation leads to ${name}`,
    { tag: ['@regression', '@e2e', '@p1', '@automated', '@shell'] },
    async ({ page }) => {
      const shell = new ShellPage(page);
      await shell.goto('/');

      await shell.openNav(name);

      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    },
  );
}

test(
  'TC-TORRA-004 the skip link moves focus to the main content',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@shell'] },
  async ({ page }) => {
    const shell = new ShellPage(page);
    await shell.goto('/');

    await shell.pressKey('Tab');
    await expect(shell.skipLink).toBeFocused();
    await shell.pressKey('Enter');

    await expect(shell.main).toBeFocused();
  },
);

test(
  'TC-TORRA-005 the release picker offers the shipped releases',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@shell'] },
  async ({ page, api }) => {
    const response = await api.get('/torra/api/releases');
    const { releases } = (await response.json()) as {
      releases: { id: string; shipped: boolean }[];
    };
    const shipped = releases.filter((release) => release.shipped).map((release) => release.id);
    const shell = new ShellPage(page);

    await shell.goto('/');

    await expect(shell.releasePicker.getByRole('option', { selected: true })).toHaveText(
      'v1.0 · catalogue',
    );
    const offered = await shell.releasePicker
      .locator('option:not([disabled])')
      .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value));
    expect(offered).toEqual(shipped);
  },
);
