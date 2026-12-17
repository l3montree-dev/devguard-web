// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { test, type Page } from "@playwright/test";
import { docShot } from "../../doc-shot";
import { clickNavDropdownItem, goto } from "../../utils";
import { openSettingsSection } from "./settings-nav";

export class RepoFlow {
  constructor(private page: Page) {}

  // the create form is rendered inline as long as the group is still empty,
  // otherwise it only opens after clicking the create button
  private async openCreateRepoForm() {
    const inlineForm = this.page.getByTestId("create-repository-form");
    await inlineForm
      .or(this.page.getByTestId("create-repository-button"))
      .first()
      .waitFor({ state: "visible", timeout: 30_000 });
    if (!(await inlineForm.isVisible())) {
      await this.page
        .getByTestId("create-repository-button")
        .click({ timeout: 30_000 });
    }
  }

  async createGitHubRepo(name: string, description: string) {
    await this.openCreateRepoForm();
    await this.page
      .getByTestId("repository-name")
      .waitFor({ state: "visible" });
    await docShot(this.page, test.info(), "repo-creation-dialog");
    await this.page.getByTestId("repository-name").click();
    await this.page.getByTestId("repository-name").fill(name);
    await this.page.getByTestId("repository-description").click();
    await this.page.getByTestId("repository-description").fill(description);
    await this.page.getByTestId("create-repository-submit-button").click();
  }

  async createGitLabRepo(name: string, description: string) {
    await this.openCreateRepoForm();
    await this.page
      .getByTestId("repository-name")
      .waitFor({ state: "visible" });
    await this.page.getByTestId("repository-name").click();
    await this.page.getByTestId("repository-name").fill(name);
    await this.page.getByTestId("repository-description").click();
    await this.page.getByTestId("repository-description").fill(description);
    await this.page.getByTestId("create-repository-submit-button").click();
    await this.page
      .getByTestId("build-platform-gitlab")
      .click({ timeout: 30_000 });
    await this.page
      .locator('[data-testid="build-platform-gitlab"][data-state="on"]')
      .waitFor();
  }

  async deleteRepo() {
    await this.page
      .locator(".level-repo")
      .getByTestId("repository-settings")
      .click({ timeout: 30_000 });
    await openSettingsSection(this.page, "danger-zone");
    await this.page.getByTestId("delete-repository-button").click();
    await this.page.getByTestId("alert-confirm-button").click();
  }

  async settingClickthroughRepo() {
    await this.openSecurityRequirements();
    await this.page.getByTestId("confidentiality-requirement-low").click();
    await this.page.getByTestId("integrity-requirement-high").click();
    await this.page.getByTestId("availability-requirement-low").click();
    await this.page.getByTestId("save-security-requirements-button").click();
    await openSettingsSection(this.page, "vulnerability-management");
    await this.page.getByTestId("enable-public-access-switch").click();
    await this.page.mouse.wheel(0, 300);
    await docShot(this.page, test.info(), "public-access");
    await this.page
      .getByTestId("save-vulnerability-management-settings-button")
      .click();
  }

  async openSecurityRequirements() {
    await this.page.getByTestId("repository-settings").click();
    await openSettingsSection(this.page, "security-requirements");
    await this.page
      .getByTestId("configure-security-requirements-button")
      .click();
  }

  async openDependencyInsights() {
    await clickNavDropdownItem(
      this.page,
      "nav-asset-dependencies",
      "nav-asset-dependency-insights",
    );
    await docShot(this.page, test.info(), "dependency-insights-overview");
  }

  async openDependencyRiskTable() {
    await this.page
      .getByTestId("nav-asset-dependencies")
      .getByRole("link")
      .click();
  }

  async publishRepo() {
    await this.page.getByTestId("repository-settings").click();
    await openSettingsSection(this.page, "danger-zone");
    await this.page.getByTestId("publish-repo-switch").click();
    await this.page.getByTestId("alert-confirm-button").click();
  }

  async publishRepoURLs() {
    await this.page.getByTestId("repository-settings").click();
    await openSettingsSection(this.page, "vulnerability-management");
    await this.page.getByTestId("enable-public-access-switch").click();
    await this.page
      .getByTestId("save-vulnerability-management-settings-button")
      .click();
  }

  async copyPublishedSBOMUrl(): Promise<string> {
    await this.page.getByTestId("urls-collapsible").click();
    await this.page.locator('button[name="clipboard-sbom-url"]').click();
    return this.page.locator('input[name="inputsbom-url"]').inputValue();
  }

  async navigateToGroup() {
    const match = this.page.url().match(/^(.*\/projects\/[^/]+)/);
    if (!match) {
      throw new Error(`Cannot derive group URL from ${this.page.url()}`);
    }
    await goto(this.page, match[1]);
  }
}
