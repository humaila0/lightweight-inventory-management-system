import { test } from "@playwright/test";
import { ProductPage } from "../pages/ProductPage";
import { StockPage } from "../pages/StockPage";

test.describe("Stock Management", () => {
  test("TC-005 Stock In and TC-006 Stock Out", async ({ page }) => {
    const suffix = Date.now();
    const name = `Stock Widget ${suffix}`;
    const sku = `ST-${suffix}`;
    const products = new ProductPage(page);
    const stock = new StockPage(page);

    await products.open();
    await products.fillForm({ name, sku, quantity: "10" });
    await products.save();

    await stock.open();
    await stock.selectProduct(name);
    await stock.setQuantity("5");
    await stock.stockIn();
    await stock.expectCurrentStock(name, "15");

    await stock.selectProduct(name);
    await stock.setQuantity("3");
    await stock.stockOut();
    await stock.expectCurrentStock(name, "12");
  });

  test("TC-007 Prevent Negative Stock", async ({ page }) => {
    const suffix = Date.now();
    const name = `Negative Widget ${suffix}`;
    const sku = `NG-${suffix}`;
    const products = new ProductPage(page);
    const stock = new StockPage(page);

    await products.open();
    await products.fillForm({ name, sku, quantity: "2" });
    await products.save();

    await stock.open();
    await stock.selectProduct(name);
    await stock.setQuantity("10");
    await stock.stockOut();
    await stock.expectError("Cannot remove stock: quantity would go below zero");
  });
});
