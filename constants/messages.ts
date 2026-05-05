export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Epic sadface: Username and password do not match any user in this service',
  LOCKED_OUT_USER: 'Epic sadface: Sorry, this user has been locked out.',
  USERNAME_REQUIRED: 'Epic sadface: Username is required',
  PASSWORD_REQUIRED: 'Epic sadface: Password is required',
} as const;

export const SUCCESS_MESSAGES = {
  ORDER_COMPLETE_HEADER: 'Thank you for your order!',
  ORDER_COMPLETE_TEXT:
    'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
} as const;

export const PAGE_TITLES = {
  SWAG_LABS: 'Swag Labs',
  PRODUCTS: 'Products',
  YOUR_CART: 'Your Cart',
  CHECKOUT_INFO: 'Checkout: Your Information',
  CHECKOUT_OVERVIEW: 'Checkout: Overview',
  CHECKOUT_COMPLETE: 'Checkout: Complete!',
} as const;
