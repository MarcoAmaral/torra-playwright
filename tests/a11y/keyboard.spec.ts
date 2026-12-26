import type { Locator } from '@playwright/test';
import { coffees, coffeesWhere } from '../../src/catalogue.js';
import { ContactPage } from '../../src/pages/ContactPage.js';
import { ShellPage } from '../../src/pages/ShellPage.js';
import { ShopPage } from '../../src/pages/ShopPage.js';
import { expect, test } from '../../src/fixtures.js';

// Press Tab once per target and expect focus to land on it, in order.
async function tabThrough(shell: ShellPage, targets: [string, Locator][]): Promise<void> {
  for (const [name, target] of targets) {
    await shell.pressKey('Tab');
    await expect(target, name).toBeFocused();
  }
}

function headerOrder(shell: ShellPage): [string, Locator][] {
  return [
    ['skip link', shell.skipLink],
    ['Torra', shell.logo],
    ['Shop', shell.navLink('Shop')],
    ['Contact', shell.navLink('Contact')],
    ['API', shell.navLink('API')],
    ['Release', shell.releasePicker],
    ['Cart', shell.cart],
  ];
}

test(
  'TC-TORRA-220 the header is in tab order',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@a11y'] },
  async ({ page }) => {
    const shell = new ShellPage(page);
    await shell.goto('/');

    await tabThrough(shell, headerOrder(shell));

    await expect(shell.cart).toBeFocused();
  },
);

test(
  'TC-TORRA-221 the contact form works by keyboard alone',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@a11y'] },
  async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto('/contact');
    const values = {
      Name: 'Ana Souza',
      Email: 'ana@example.com',
      Subject: 'Wholesale',
      Message: 'Do you sell 5 kg bags?',
    } as const;

    await tabThrough(contact, headerOrder(contact));
    for (const label of ['Name', 'Email', 'Subject', 'Message'] as const) {
      await tabThrough(contact, [[label, contact.field(label)]]);
      await contact.typeText(values[label]);
    }
    await tabThrough(contact, [['Send message', contact.sendButton]]);
    await contact.pressKey('Enter');

    await expect(contact.status).toHaveText('Thanks, Ana Souza. Your message is in.');
  },
);

test(
  'TC-TORRA-222 the reset dialog opens and closes by keyboard',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@a11y'] },
  async ({ page }) => {
    const shell = new ShellPage(page);
    await shell.goto('/');
    await shell.focusReset();
    await expect(shell.resetButton).toBeFocused();

    await shell.pressKey('Enter');
    const dialog = shell.resetDialog();

    await expect(dialog.dialog).toBeVisible();
    await expect(dialog.cancelButton).toBeFocused();

    await dialog.pressEscape();

    await expect(dialog.dialog).toBeHidden();
    await expect(shell.resetButton).toBeFocused();
  },
);

test(
  'TC-TORRA-223 a shop filter is chosen by keyboard',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@a11y'] },
  async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto('/shop');
    await expect(shop.cards).toHaveCount(coffees.length);

    await tabThrough(shop, [
      ...headerOrder(shop),
      ['Roast: All', shop.option('Roast', 'All')],
      ['Roast: Light', shop.option('Roast', 'Light')],
      ['Roast: Medium', shop.option('Roast', 'Medium')],
      ['Roast: Medium-dark', shop.option('Roast', 'Medium-dark')],
      ['Roast: Dark', shop.option('Roast', 'Dark')],
    ]);
    await shop.pressKey('Enter');

    await expect(shop.option('Roast', 'Dark')).toHaveAttribute('aria-pressed', 'true');
    await expect(shop.cards).toHaveCount(coffeesWhere((coffee) => coffee.roast === 'dark').length);
  },
);
