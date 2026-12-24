import { ShellPage } from './ShellPage.js';

export class HomePage extends ShellPage {
  readonly heading = this.page.getByRole('heading', {
    level: 1,
    name: 'Brazilian coffee, roasted to order',
  });
  readonly cta = this.page.getByRole('link', { name: 'Shop the roasts' });
  readonly hero = this.page.getByRole('img', {
    name: 'A Torra coffee pouch, Cerrado Mineiro medium roast, 250 g, with a small heap of roasted beans',
  });
  readonly featured = this.page.getByRole('region', { name: 'From the roastery' });
  readonly featuredCards = this.featured.getByRole('article');

  async openShop(): Promise<void> {
    await this.cta.click();
  }
}
