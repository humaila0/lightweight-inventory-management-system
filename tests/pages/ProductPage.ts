import { Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class ProductPage extends BasePage {
  async open() {
    await this.goto("/products");
    await expect(this.page.getByRole("heading", { name: "Products" })).toBeVisible();
  }

  async fillForm(data: {
    name: string;
    sku: string;
    category?: string;
    price?: string;
    quantity?: string;
    reorder_level?: string;
  }) {
    const form = this.page.locator("form").first();
    await form.getByPlaceholder("Product Name *").fill(data.name);
    await form.getByPlaceholder("SKU *").fill(data.sku);
    if (data.category) await form.getByPlaceholder("Category", { exact: true }).fill(data.category);
    if (data.price) await form.getByPlaceholder("Price").fill(data.price);
    if (data.quantity) await form.getByPlaceholder("Quantity").fill(data.quantity);
    if (data.reorder_level) await form.getByPlaceholder("Reorder Level").fill(data.reorder_level);
  }

  async save() {
    await this.page.getByRole("button", { name: "Save" }).click();
  }

  async update() {
    await this.page.getByRole("button", { name: "Update" }).click();
  }

  async search(term: string) {
    await this.page.getByPlaceholder("Search by name, SKU, or category...").fill(term);
  }

  async expectInTable(text: string) {
    await expect(this.page.locator("table").getByText(text)).toBeVisible();
  }

  async editRow(name: string) {
    const row = this.page.locator("tr", { hasText: name });
    await row.getByRole("button", { name: "Edit" }).click();
  }

  async deleteRow(name: string) {
    await this.acceptDialog();
    const row = this.page.locator("tr", { hasText: name });
    await row.getByRole("button", { name: "Delete" }).click();
  }
}
