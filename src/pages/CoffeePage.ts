import { ShellPage } from './ShellPage.js';

export class CoffeePage extends ShellPage {
  readonly heading = this.main.getByRole('heading', { level: 1 });
  readonly specs = this.main.getByRole('region', { name: 'About this coffee' });
  readonly specTerms = this.specs.getByRole('term');
  readonly specValues = this.specs.getByRole('definition');
  readonly price = this.main.getByRole('status');
  readonly stock = this.main.getByText(/^(In stock|Only \d+ left|Sold out)$/);
  readonly image = this.main.getByRole('img');
  readonly backLink = this.main.getByRole('link', { name: 'All coffees' });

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
