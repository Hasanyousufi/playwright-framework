import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../constants/routes';
import { CheckoutInfo } from '../test-data/payment.data';

export class CheckoutPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly finishButton: Locator;
  readonly summarySubtotal: Locator;
  readonly summaryTotal: Locator;
  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page, 'checkout');
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.summarySubtotal = page.locator('[data-test="subtotal-label"]');
    this.summaryTotal = page.locator('[data-test="total-label"]');
    this.completeHeader = page.locator('[data-test="complete-header"]');
    this.completeText = page.locator('[data-test="complete-text"]');
    this.backHomeButton = page.locator('[data-test="back-to-products"]');
  }

  async fillCheckoutForm(info: CheckoutInfo): Promise<void> {
    this.logger.info('Filling checkout form');
    await this.fillWhenReady(this.firstNameInput, info.firstName);
    await this.fillWhenReady(this.lastNameInput, info.lastName);
    await this.fillWhenReady(this.postalCodeInput, info.postalCode);
  }

  async clickContinue(): Promise<void> {
    await this.clickWhenReady(this.continueButton);
    await this.waitForUrl(ROUTES.CHECKOUT_STEP_TWO);
  }

  async clickFinish(): Promise<void> {
    this.logger.info('Finishing checkout');
    await this.clickWhenReady(this.finishButton);
    await this.waitForUrl(ROUTES.CHECKOUT_COMPLETE);
  }

  async getConfirmationHeader(): Promise<string> {
    return (await this.completeHeader.textContent())?.trim() ?? '';
  }

  async getConfirmationText(): Promise<string> {
    return (await this.completeText.textContent())?.trim() ?? '';
  }
}
