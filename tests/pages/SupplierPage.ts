import { Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class SupplierPage extends BasePage {
  async open() {
    await this.goto("/suppliers");
    await expect(this.page.getByRole("heading", { name: "Suppliers" })).toBeVisible();
  }

  async fillForm(data: {
    name: string;
    contact_person?: string;
    email?: string;
    phone?: string;
  }) {
    await this.page.getByPlaceholder("Supplier Name *").fill(data.name);
    if (data.contact_person) await this.page.getByPlaceholder("Contact Person").fill(data.contact_person);
    if (data.email) await this.page.getByPlaceholder("Email").fill(data.email);
    if (data.phone) await this.page.getByPlaceholder("Phone").fill(data.phone);
  }

  async save() {
    await this.page.getByRole("button", { name: "Save" }).click();
  }

  async update() {
    await this.page.getByRole("button", { name: "Update" }).click();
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
