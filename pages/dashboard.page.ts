import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../constants/routes';

export class DashboardPage extends BasePage {
  readonly pageTitle: Locator;
  readonly inventoryContainer: Locator;
  readonly inventoryItems: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly burgerMenu: Locator;
  readonly logoutLink: Locator;
  readonly sortDropdown: Locator;

  constructor(page: Page) {
    super(page, 'dashboard');
    this.pageTitle = page.locator('.title');
    this.inventoryContainer = page.locator('[data-test="inventory-container"]');
    this.inventoryItems = page.locator('.inventory_item');
    this.cartLink = page.locator('.shopping_cart_link');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.burgerMenu = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.locator('#logout_sidebar_link');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
  }

  async waitUntilLoaded(): Promise<void> {
    await this.waitForUrl(ROUTES.INVENTORY);
    await this.inventoryContainer.waitFor({ state: 'visible' });
  }

  async addItemToCart(itemName: string): Promise<void> {
    const slug = itemName.toLowerCase().replace(/\s+/g, '-');
    const addButton = this.page.locator(`[data-test="add-to-cart-${slug}"]`);
    this.logger.info(`Adding "${itemName}" to cart`);
    await this.clickWhenReady(addButton);
  }

  async getCartCount(): Promise<number> {
    if (!(await this.isVisible(this.cartBadge))) return 0;
    const text = (await this.cartBadge.textContent())?.trim() ?? '0';
    return Number(text);
  }

  async openCart(): Promise<void> {
    await this.clickWhenReady(this.cartLink);
  }

  async sortBy(option: 'az' | 'za' | 'lohi' | 'hilo'): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async logout(): Promise<void> {
    await this.clickWhenReady(this.burgerMenu);
    await this.clickWhenReady(this.logoutLink);
  }
}
