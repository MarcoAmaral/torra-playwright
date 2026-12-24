import { ShellPage } from './ShellPage.js';

export type FilterLabel = 'Roast' | 'Origin' | 'Brew method';

export class ShopPage extends ShellPage {
  readonly heading = this.page.getByRole('heading', { level: 1, name: 'Shop' });
  readonly cards = this.main.getByRole('article');
  readonly count = this.main.getByRole('status');
  readonly empty = this.main.getByText('No coffee matches these filters.');

  card(name: string) {
    return this.cards.filter({ has: this.page.getByRole('link', { name }) });
  }

  filter(label: FilterLabel) {
    return this.main.getByRole('group', { name: label });
  }

  option(label: FilterLabel, option: string) {
    return this.filter(label).getByRole('button', { name: option, exact: true });
  }

  stock(name: string) {
    return this.card(name).getByText(/^(In stock|Only \d+ left|Sold out)$/);
  }

  async choose(label: FilterLabel, option: string): Promise<void> {
    await this.option(label, option).click();
  }

  async openCoffee(name: string): Promise<void> {
    await this.card(name).getByRole('link', { name }).click();
  }
}
