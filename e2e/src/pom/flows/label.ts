// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later
import { expect, test, type Page } from "@playwright/test";
import { docShot } from "../../doc-shot";
import { DevGuardNavigationLevel } from "../devguard";
import { openSettingsSection } from "./settings-nav";

export class LabelFlow {
  constructor(private page: Page) {}

  async addRepoContact(name: string, description: string) {
    await this.page.getByTestId("repository-settings").click();
    await openSettingsSection(this.page, "contact");
    await this.page.getByTestId("contact-name-input").fill(name);
    await this.page.getByTestId("contact-description-input").fill(description);
    await this.page.getByTestId("save-contact-button").click();
    await expect(
      this.page.getByRole("button", { name: "Remove contact" }),
    ).toBeVisible({ timeout: 10_000 });
    await docShot(this.page, test.info(), "contact-settings-repo");
  }

  async addRepoLabel(name: string, description: string) {
    await this.page.getByTestId("repository-settings").click();
    await openSettingsSection(this.page, "labels");
    await this.page.getByTestId("add-label-button").click();
    await this.page.getByTestId("label-name-input").fill(name);
    await this.page.getByTestId("label-description-input").fill(description);
    const dialog = this.page.getByRole("dialog");
    await docShot(this.page, test.info(), "label-creation-dialog");
    await this.page.getByTestId("submit-label-button").click();
    await expect(dialog).toBeHidden({ timeout: 10_000 });
  }

  async attachLabelToFirstArtifact(label: string) {
    await this.page.getByTestId("nav-asset-artifacts").click();
    await this.page.getByTestId("artifact-options-button").first().click();
    await this.page.getByTestId("edit-artifact-menu-item").click();
    await this.page.getByTestId("edit-artifact-labels-button").click();
    await this.page.getByRole("option", { name: label }).click();
    await this.page.keyboard.press("Escape");
    const dialog = this.page.getByRole("dialog");
    await docShot(this.page, test.info(), "artifact-labels-edit");
    await this.page.getByTestId("submit-artifact-button").click();
    await expect(dialog).toBeHidden({ timeout: 10_000 });
  }

  async openGroupLabelOverview(label: string) {
    await this.page
      .locator(
        `${DevGuardNavigationLevel.Group} [data-testid="nav-group-overview"]`,
      )
      .click();
    // The overview preselects the default "latest" label (tag based), which the
    // branch artifact of the test does not carry, so the filter would match nothing.
    const removeLatest = this.page.getByRole("button", {
      name: "Remove label latest",
    });
    await expect(removeLatest).toBeVisible({ timeout: 15_000 });
    await removeLatest.click();
    await expect(removeLatest).toBeHidden();
    await this.page.getByTestId("label-filter-button").click();
    await this.page.getByRole("option", { name: label }).click();
    await this.page.keyboard.press("Escape");
    await expect(this.page.getByText("Are we set up to react?")).toBeVisible({
      timeout: 15_000,
    });
    await docShot(this.page, test.info(), "label-overview-group");
  }
}
