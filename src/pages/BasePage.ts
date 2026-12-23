import type { Page } from '@playwright/test';

export class BasePage {
  constructor(protected readonly page: Page) {}

  async goto(path: string): Promise<void> {
    const target = path === '/' ? '/torra/' : `/torra${path}`;
    // goto-ok: the one place a page object opens a path under /torra
    await this.page.goto(target);
  }
}
