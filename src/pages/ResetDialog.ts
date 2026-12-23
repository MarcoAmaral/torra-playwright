import { BasePage } from './BasePage.js';

export class ResetDialog extends BasePage {
  readonly dialog = this.page.getByRole('dialog', { name: 'Reset practice data?' });
  readonly status = this.page.getByRole('status');

  async cancel(): Promise<void> {
    await this.dialog.getByRole('button', { name: 'Cancel' }).click();
  }

  async confirm(): Promise<void> {
    await this.dialog.getByRole('button', { name: 'Reset', exact: true }).click();
  }

  async containsFocus(): Promise<boolean> {
    return this.dialog.evaluate((el) => el.contains(document.activeElement));
  }

  async pressEscape(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }
}
