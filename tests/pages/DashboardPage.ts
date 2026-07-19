import { Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class DashboardPage extends BasePage {
  async open() {
    await this.goto("/");
    await expect(this.page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  }

  async expectStat(label: string) {
    await expect(this.page.getByText(label, { exact: true }).first()).toBeVisible();
  }
}
