import { test, expect } from '@playwright/test';
import { ProductPage } from '../pages/product.page';
import { CartPage } from '../pages/cart.page';

test('cart shows one line of 3 Combination Pliers with the correct line total', async ({ page }) => {
  const product = new ProductPage(page);
  const cart = new CartPage(page);

  await product.open('Combination Pliers');
  await product.setQuantity(3);
  await product.addToCart();

  // Wait for the add to finish before opening the cart.
  await expect(page.getByRole('alert')).toContainText('Product added to shopping cart');

  await cart.open();
  await expect(page).toHaveURL(/checkout/);
  await cart.expectLine('Combination Pliers', 3);
  await cart.expectLineTotalIsQuantityTimesUnitPrice('Combination Pliers', 3);
});
