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
