import { BasePage } from './BasePage.js';

export class ShellPage extends BasePage {
  readonly skipLink = this.page.getByRole('link', { name: 'Skip to main content' });
  readonly logo = this.page.getByRole('banner').getByRole('link', { name: 'Torra' });
  readonly nav = this.page.getByRole('navigation', { name: 'Main' });
  readonly releasePicker = this.page.getByRole('combobox', { name: 'Release' });
  readonly cart = this.page.getByRole('link', { name: /^Cart/ });
  readonly main = this.page.getByRole('main');
  readonly footer = this.page.getByRole('contentinfo');
}
