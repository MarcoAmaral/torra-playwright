import { ShellPage } from './ShellPage.js';

export class ShopPage extends ShellPage {
  readonly heading = this.page.getByRole('heading', { level: 1, name: 'Shop' });
  readonly cards = this.main.getByRole('article');

  card(name: string) {
    return this.cards.filter({ has: this.page.getByRole('link', { name }) });
  }
}
