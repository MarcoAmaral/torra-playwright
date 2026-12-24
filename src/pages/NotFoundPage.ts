import { BasePage } from './BasePage.js';

export class NotFoundPage extends BasePage {
  readonly heading = this.page.getByRole('heading', { level: 1, name: 'Page not found' });
  readonly backLink = this.page.getByRole('link', { name: 'Back to the home page' });

  async goBackToShop(): Promise<void> {
    await this.backLink.click();
  }
}
