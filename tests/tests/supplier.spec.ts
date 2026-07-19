import { test, expect } from "@playwright/test";
import { readFileSync } from "fs";
import { join } from "path";
import { SupplierPage } from "../pages/SupplierPage";

const supplierData = JSON.parse(
  readFileSync(join(__dirname, "../test-data/suppliers.json"), "utf-8")
);

test.describe("Supplier Management", () => {
  test("TC-008 Add Supplier", async ({ page }) => {
    const suffix = Date.now();
    const name = `${supplierData.add.name} ${suffix}`;
    const suppliers = new SupplierPage(page);

    await suppliers.open();
    await suppliers.fillForm({
      name,
      contact_person: supplierData.add.contact_person,
      email: supplierData.add.email,
      phone: supplierData.add.phone,
    });
    await suppliers.save();
    await suppliers.expectInTable(name);
  });

  test("TC-009 Update Supplier", async ({ page }) => {
    const suffix = Date.now();
    const name = `Supplier Update ${suffix}`;
    const updatedName = `Supplier Updated ${suffix}`;
    const suppliers = new SupplierPage(page);

    await suppliers.open();
    await suppliers.fillForm({ name, contact_person: "Bob" });
    await suppliers.save();
    await suppliers.editRow(name);
    await suppliers.fillForm({ name: updatedName, contact_person: "Bob" });
    await suppliers.update();
    await suppliers.expectInTable(updatedName);
  });

  test("TC-010 Delete Supplier", async ({ page }) => {
    const suffix = Date.now();
    const name = `Supplier Delete ${suffix}`;
    const suppliers = new SupplierPage(page);

    await suppliers.open();
    await suppliers.fillForm({ name });
    await suppliers.save();
    await suppliers.expectInTable(name);
    await suppliers.deleteRow(name);
    await expect(page.locator("table").getByText(name)).not.toBeVisible();
  });
});
