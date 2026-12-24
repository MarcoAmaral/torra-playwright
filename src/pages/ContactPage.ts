import { ShellPage } from './ShellPage.js';

export type ContactField = 'Name' | 'Email' | 'Subject' | 'Message';

const ERRORS: Record<ContactField, string> = {
  Name: 'Enter your name',
  Email: 'Enter an email like name@example.com',
  Subject: 'Enter a subject',
  Message: 'Enter a message',
};

export class ContactPage extends ShellPage {
  readonly heading = this.page.getByRole('heading', { level: 1, name: 'Contact the roastery' });
  readonly hint = this.main.getByText('Up to 2000 characters.');
  readonly sendButton = this.main.getByRole('button', { name: /^(Send message|Sending…)$/ });
  readonly status = this.main.getByRole('status');

  field(label: ContactField) {
    return this.main.getByLabel(label, { exact: true });
  }

  errorText(label: ContactField): string {
    return ERRORS[label];
  }

  error(label: ContactField) {
    return this.main.getByText(ERRORS[label], { exact: true });
  }

  async fill(values: Partial<Record<ContactField, string>>): Promise<void> {
    for (const [label, value] of Object.entries(values) as [ContactField, string][]) {
      await this.field(label).fill(value);
    }
  }

  async type(label: ContactField, text: string): Promise<void> {
    await this.field(label).pressSequentially(text);
  }

  async send(): Promise<void> {
    await this.sendButton.click();
  }

  async sendTwice(): Promise<void> {
    await this.sendButton.dblclick();
  }
}
