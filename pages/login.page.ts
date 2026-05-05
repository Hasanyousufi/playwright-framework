import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../constants/routes';
import { UserCredentials } from '../test-data/login.data';

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly loginLogo: Locator;

  constructor(page: Page) {
    super(page, 'login');
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
    this.loginLogo = page.locator('.login_logo');
  }

  async open(): Promise<void> {
    await this.goto(ROUTES.LOGIN);
    await this.loginLogo.waitFor({ state: 'visible' });
  }

  async login(credentials: UserCredentials): Promise<void> {
    this.logger.info(`Logging in as "${credentials.username}"`);
    await this.fillWhenReady(this.usernameInput, credentials.username);
    await this.fillWhenReady(this.passwordInput, credentials.password);
    await this.clickWhenReady(this.loginButton);
  }

  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent())?.trim() ?? '';
  }
}
