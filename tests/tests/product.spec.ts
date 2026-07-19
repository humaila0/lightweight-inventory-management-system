import { test, expect } from "@playwright/test";
import { readFileSync } from "fs";
import { join } from "path";
import { ProductPage } from "../pages/ProductPage";

const productData = JSON.parse(
  readFileSync(join(__dirname, "../test-data/products.json"), "utf-8")
);

test.describe("Product Management", () => {
  test("TC-001 Add Product", async ({ page }) => {
    const suffix = Date.now();
    const name = `${productData.add.name} ${suffix}`;
    const sku = `PW-${suffix}`;
    const products = new ProductPage(page);

    await products.open();
    await products.fillForm({
      name,
      sku,
      category: productData.add.category,
      price: productData.add.price,
      quantity: productData.add.quantity,
      reorder_level: productData.add.reorder_level,
    });
    await products.save();
    await products.expectInTable(name);
    await products.expectInTable(sku);
  });

  test("TC-002 Update Product", async ({ page }) => {
    const suffix = Date.now();
    const name = `Update Widget ${suffix}`;
    const sku = `UP-${suffix}`;
    const updatedName = `Updated Widget ${suffix}`;
    const products = new ProductPage(page);

    await products.open();
    await products.fillForm({ name, sku, quantity: "5" });
    await products.save();
    await products.editRow(name);
    await products.fillForm({ name: updatedName, sku, quantity: "5" });
    await products.update();
    await products.expectInTable(updatedName);
  });

  test("TC-003 Delete Product", async ({ page }) => {
    const suffix = Date.now();
    const name = `Delete Widget ${suffix}`;
    const sku = `DL-${suffix}`;
    const products = new ProductPage(page);

    await products.open();
    await products.fillForm({ name, sku, quantity: "1" });
    await products.save();
    await products.expectInTable(name);
    await products.deleteRow(name);
    await expect(page.locator("table").getByText(name)).not.toBeVisible();
  });

  test("TC-004 Search Product", async ({ page }) => {
    const suffix = Date.now();
    const name = `Search Widget ${suffix}`;
    const sku = `SR-${suffix}`;
    const products = new ProductPage(page);

    await products.open();
    await products.fillForm({ name, sku, quantity: "3" });
    await products.save();
    await products.search("Search Widget");
    await products.expectInTable(name);
  });
});
