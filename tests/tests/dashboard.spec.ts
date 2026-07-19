import { test } from "@playwright/test";
import { DashboardPage } from "../pages/DashboardPage";

test.describe("Dashboard", () => {
  test("TC-011 Verify Statistics", async ({ page }) => {
    const dashboard = new DashboardPage(page);

    await dashboard.open();
    await dashboard.expectStat("Total Products");
    await dashboard.expectStat("Total Suppliers");
    await dashboard.expectStat("Low Stock");
    await dashboard.expectStat("Out of Stock");
    await dashboard.expectStat("Low Stock Products");
  });
});
