// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from "@playwright/test";
import { DevGuardPOM } from "./pom/devguard";

test.use({ viewport: { width: 1440, height: 900 } });

test.describe("DevGuard label flows", () => {
  let devguardPOM: DevGuardPOM;

  test.beforeEach(async ({ page }) => {
    devguardPOM = new DevGuardPOM(page);
    await devguardPOM.loadDevGuard();
    await devguardPOM.createTestOrganizationGroupAndRepo();
    await devguardPOM.setupSbomUpload();
  });

  test("add a contact, add a label and view the label overview", async () => {
    await devguardPOM
      .label()
      .addRepoContact("Team Platform", "#team-platform on Slack");
    await devguardPOM
      .label()
      .addRepoLabel("production", "Artifacts deployed to production");
    await devguardPOM.label().attachLabelToFirstArtifact("production");
    await devguardPOM.repo().navigateToGroup();
    await devguardPOM.label().openGroupLabelOverview("production");
  });
});
