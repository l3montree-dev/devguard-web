// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { Locator, Page } from "@playwright/test";
import fs from "fs";
import path from "path";
import { RepoFlow } from "./repo";
import { clickNavDropdownItem } from "../../utils";

export class SetupFlow {
  constructor(private page: Page) {}

  private repo(): RepoFlow {
    return new RepoFlow(this.page);
  }

  async uploadSbomFile(inputFile: string) {
    // the onboarding page has a single upload field which detects the file type
    await this.page
      .getByTestId("file-upload-input-onboarding-upload")
      .setInputFiles(inputFile);
    await this.page.getByTestId("onboarding-upload-submit").click();
    await this.page.waitForURL(/\/(dependency-risks|code-risks|vex-rules)/);
  }

  async setupAutoRiskScanning() {
    await this.page.getByTestId("gitlab-connect-repository").click();
  }

  async createGitLabIntegration(name: string, url: string, token: string) {
    await this.page.getByTestId("gitlab-pat-name").click();
    await this.page.getByTestId("gitlab-pat-name").fill(name);
    await this.page.getByTestId("gitlab-base-url-input").click();
    await this.page.getByTestId("gitlab-base-url-input").fill(url);
    await this.page.getByTestId("gitlab-pat-input").click();
    await this.page.getByTestId("gitlab-pat-input").fill(token);
    await this.page.getByTestId("gitlab-pat-save-button").click();
  }

  async selectGitLabRepo() {
    await this.page.getByTestId("repo-selector").click();
    await this.page.getByTestId("repo-selector-option").first().click();
    await this.page.getByTestId("connect-repository-button").click();
    await this.page.getByTestId("continue-connect-repository-button").click();
  }

  async startAutoSetupGitLab() {
    await this.page.getByTestId("use-autosetup-button").click();
    await this.page
      .getByTestId("view-merge-request-button")
      .waitFor({ state: "visible" });
  }

  // A CycloneDX VEX states about its metadata component, and its rules only
  // apply to an asset whose artifact is that product. The fixture names a fixed
  // product, so retarget it to the default artifact of the current asset.
  async uploadVEXForCurrentAsset(inputFile: string) {
    const [, organizationSlug, , projectSlug, , assetSlug] = new URL(
      this.page.url(),
    ).pathname.split("/");
    const artifactPurl = `pkg:devguard/${organizationSlug}/${projectSlug}/${assetSlug}`;
    const vex = JSON.parse(fs.readFileSync(inputFile, "utf-8"));
    vex.metadata.component = {
      ...vex.metadata.component,
      "bom-ref": artifactPurl,
      name: artifactPurl,
      purl: artifactPurl,
    };
    await this.uploadVEX({
      name: path.basename(inputFile),
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(vex)),
    });
  }

  async uploadVEX(inputFile: Parameters<Locator["setInputFiles"]>[0]) {
    await clickNavDropdownItem(
      this.page,
      "nav-asset-dependencies",
      "nav-asset-vex-rules",
    );
    await this.page.getByTestId("upload-vex-button").click();
    await this.page.getByTestId("upload-vex-file").click();
    await this.page
      .getByTestId("file-upload-input-file-upload-vex")
      .setInputFiles(inputFile);
    await this.page.getByTestId("upload-vex-file-selected-button").click();
  }
}
