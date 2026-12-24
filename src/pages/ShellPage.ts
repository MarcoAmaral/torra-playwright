import { BasePage } from './BasePage.js';
import { ResetDialog } from './ResetDialog.js';

export class ShellPage extends BasePage {
  readonly skipLink = this.page.getByRole('link', { name: 'Skip to main content' });
  readonly logo = this.page.getByRole('banner').getByRole('link', { name: 'Torra' });
  readonly nav = this.page.getByRole('navigation', { name: 'Main' });
  readonly releasePicker = this.page.getByRole('combobox', { name: 'Release' });
  readonly cart = this.page.getByRole('link', { name: /^Cart/ });
  readonly main = this.page.getByRole('main');
  readonly footer = this.page.getByRole('contentinfo');
  readonly resetButton = this.footer.getByRole('button', { name: 'Reset practice data' });

  navLink(name: 'Shop' | 'Contact' | 'API') {
    return this.nav.getByRole('link', { name, exact: true });
  }

  async enabledReleaseIds(): Promise<string[]> {
    const ids: string[] = [];
    for (const option of await this.releasePicker.getByRole('option').all()) {
      if (await option.isEnabled()) ids.push((await option.getAttribute('value')) ?? '');
    }
    return ids;
  }

  async openNav(name: 'Shop' | 'Contact' | 'API'): Promise<void> {
    await this.navLink(name).click();
  }

  async openReset(): Promise<ResetDialog> {
    await this.resetButton.click();
    return this.resetDialog();
  }

  resetDialog(): ResetDialog {
    return new ResetDialog(this.page);
  }

  async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  async typeText(text: string): Promise<void> {
    await this.page.keyboard.type(text);
  }

  async focusReset(): Promise<void> {
    await this.resetButton.focus();
  }
}
