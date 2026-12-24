import { ShellPage } from './ShellPage.js';

export type ApiDocsSection = 'Your sandbox' | 'Release' | 'Rate limit' | 'Start over';

export class ApiDocsPage extends ShellPage {
  readonly heading = this.page.getByRole('heading', { level: 1, name: 'API docs' });
  readonly swaggerLink = this.main.getByRole('link', { name: 'Open Swagger UI' });
  readonly openApiLink = this.main.getByRole('link', { name: 'OpenAPI document (JSON)' });
  readonly postmanLink = this.main.getByRole('link', { name: 'Download the Postman collection' });

  section(name: ApiDocsSection) {
    return this.main.getByRole('heading', { level: 2, name, exact: true });
  }

  async downloadPostman(): Promise<string> {
    const downloading = this.page.waitForEvent('download');
    await this.postmanLink.click();
    const stream = await (await downloading).createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(chunk as Buffer);
    return Buffer.concat(chunks).toString('utf8');
  }

  async openSwagger(): Promise<void> {
    await this.swaggerLink.click();
  }
}
