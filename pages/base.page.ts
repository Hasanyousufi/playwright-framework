import { Locator, Page } from '@playwright/test';
import { Logger } from '../utils/logger.utils';
import { TIMEOUTS } from '../constants/timeouts';

export abstract class BasePage {
  protected readonly logger: Logger;

  constructor(protected readonly page: Page, tag: string) {
    this.logger = new Logger(`page:${tag}`);
  }

  async goto(path = ''): Promise<void> {
    this.logger.info(`Navigating to ${path || '/'}`);
    await this.page.goto(path);
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  async isVisible(locator: Locator, timeout: number = TIMEOUTS.SHORT): Promise<boolean> {
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  async clickWhenReady(locator: Locator, timeout: number = TIMEOUTS.EXPLICIT_WAIT): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
    await locator.click();
  }

  async fillWhenReady(
    locator: Locator,
    value: string,
    timeout: number = TIMEOUTS.EXPLICIT_WAIT
  ): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
    await locator.fill(value);
  }

  async waitForUrl(fragment: string, timeout: number = TIMEOUTS.EXPLICIT_WAIT): Promise<void> {
    await this.page.waitForURL((url) => url.toString().includes(fragment), { timeout });
  }
}
