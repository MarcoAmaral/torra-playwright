import { ShellPage } from './ShellPage.js';

export class CoffeePage extends ShellPage {
  readonly heading = this.main.getByRole('heading', { level: 1 });
  readonly specs = this.main.getByRole('region', { name: 'About this coffee' });
  readonly price = this.main.getByRole('status');
  readonly stock = this.main.getByText(/^(In stock|Only \d+ left|Sold out)$/);
  readonly image = this.main.getByRole('img');
  readonly backLink = this.main.getByRole('link', { name: 'All coffees' });

  // Each spec row is a div holding a term and its definition.
  spec(label: string) {
    const row = this.specs
      .locator('div')
      .filter({ has: this.page.getByRole('term').filter({ hasText: new RegExp(`^${label}$`) }) });
    return row.getByRole('definition');
  }

  size(label: '250 g' | '1 kg') {
    return this.main.getByRole('radio', { name: label });
  }

  async chooseSize(label: '250 g' | '1 kg'): Promise<void> {
    await this.size(label).check();
  }

  async goBackToShop(): Promise<void> {
    await this.backLink.click();
  }
}
