import { BasePage } from './BasePage.js';

export class ResetDialog extends BasePage {
  readonly dialog = this.page.getByRole('dialog', { name: 'Reset practice data?' });
  readonly cancelButton = this.dialog.getByRole('button', { name: 'Cancel' });
  readonly status = this.page.getByRole('status');

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }

  async confirm(): Promise<void> {
    await this.dialog.getByRole('button', { name: 'Reset', exact: true }).click();
  }

  async pressEscape(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }
}
