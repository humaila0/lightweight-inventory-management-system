import { Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class StockPage extends BasePage {
  async open() {
    await this.goto("/stock");
    await expect(this.page.getByRole("heading", { name: "Stock Management" })).toBeVisible();
  }

  async selectProduct(productName: string) {
    const select = this.page.locator("select").first();
    const value = await select.evaluate((el, name) => {
      const option = Array.from(el.options).find((o) => o.textContent?.includes(name));
      return option?.value ?? "";
    }, productName);
    if (!value) throw new Error(`Product not found in select: ${productName}`);
    await select.selectOption(value);
  }

  async setQuantity(qty: string) {
    await this.page.getByPlaceholder("Quantity").fill(qty);
  }

  async stockIn() {
    await this.page.getByRole("button", { name: "Stock In" }).click();
  }

  async stockOut() {
    await this.page.getByRole("button", { name: "Stock Out" }).click();
  }

  async expectError(text: string) {
    await expect(this.page.getByText(text)).toBeVisible();
  }

  async expectCurrentStock(productName: string, qty: string) {
    const item = this.page.locator("li", { hasText: productName });
    await expect(item.getByText(qty, { exact: true })).toBeVisible();
  }
}
