import { expect, test } from '../../fixtures/test-fixtures';
import products from '../../test-data/products.json';
import { formatPrice, parsePrice } from '../../utils/price';

/**
 * TASK 3 — Add Product To Cart
 * Add 2 products → open cart → verify Product Name, Quantity, Price (and line total).
 */
test.describe('Add Product To Cart', { tag: '@cart' }, () => {
  const { blueTop, menTshirt } = products;

  test(
    'TC-08 two products added from listing appear in cart with correct name, price, quantity',
    {
      tag: '@smoke',
    },
    async ({ page, homePage, productsPage, cartPage }) => {
      await test.step('Open Products page', async () => {
        await homePage.open();
        await homePage.header.goToProducts();
        await expect(page).toHaveURL(/\/products$/);
        await expect(productsPage.allProductsHeading).toBeVisible();
      });

      await test.step('Listing shows the expected name and price for both products', async () => {
        // Guards against the test passing with wrong data: if the catalogue
        // changes, we want a clear failure HERE, not a confusing one in the cart.
        for (const product of [blueTop, menTshirt]) {
          await expect(productsPage.productName(product.id)).toHaveText(product.name);
          await expect(productsPage.productPrice(product.id)).toHaveText(product.price);
        }
      });

      await test.step(`Add "${blueTop.name}" and continue shopping`, async () => {
        await productsPage.addToCart(blueTop.id);
        await expect(productsPage.cartModalTitle).toBeVisible();
        await productsPage.continueShopping();
      });

      await test.step(`Add "${menTshirt.name}" and open cart from the modal`, async () => {
        await productsPage.addToCart(menTshirt.id);
        await expect(productsPage.cartModalTitle).toBeVisible();
        await productsPage.viewCartFromModal();
        await expect(page).toHaveURL(/\/view_cart$/);
      });

      await test.step('Cart contains exactly the 2 products with correct details', async () => {
        await expect(cartPage.rows).toHaveCount(2);

        for (const product of [blueTop, menTshirt]) {
          const row = cartPage.row(product.id);
          await expect(row.name).toHaveText(product.name);
          await expect(row.price).toHaveText(product.price);
          await expect(row.quantity).toHaveText('1');
          await expect(row.total).toHaveText(product.price);
        }
      });
    },
  );

  test('TC-09 quantity chosen on product detail page is reflected in cart and total', async ({
    page,
    productDetailPage,
    cartPage,
  }) => {
    const product = products.sleevelessDress;
    const quantity = 4;

    await productDetailPage.openProduct(product.id);
    await expect(productDetailPage.productName).toHaveText(product.name);
    await expect(productDetailPage.productPrice).toHaveText(product.price);

    await productDetailPage.addToCartWithQuantity(quantity);
    await productDetailPage.viewCartLink.click();
    await expect(page).toHaveURL(/\/view_cart$/);

    const row = cartPage.row(product.id);
    await expect(cartPage.rows).toHaveCount(1);
    await expect(row.name).toHaveText(product.name);
    await expect(row.price).toHaveText(product.price);
    await expect(row.quantity).toHaveText(String(quantity));
    await expect(row.total).toHaveText(formatPrice(parsePrice(product.price) * quantity));
  });

  test('TC-10 adding the same product twice increases quantity instead of duplicating the row', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.open();
    await productsPage.addToCart(blueTop.id);
    await productsPage.continueShopping();
    await productsPage.addToCart(blueTop.id);
    await productsPage.viewCartFromModal();

    const row = cartPage.row(blueTop.id);
    await expect(cartPage.rows).toHaveCount(1);
    await expect(row.quantity).toHaveText('2');
    await expect(row.total).toHaveText(formatPrice(parsePrice(blueTop.price) * 2));
  });
});
