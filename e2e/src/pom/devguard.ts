// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { envConfig, goto, LoggingAnalyzer } from "../utils";
import path from "path";
import { AuthFlow } from "./flows/auth";
import { OrgFlow } from "./flows/org";
import { GroupFlow } from "./flows/group";
import { RepoFlow } from "./flows/repo";
import { SetupFlow } from "./flows/setup";
import { VulnFlow } from "./flows/vuln";
import { ArtifactFlow } from "./flows/artifact";
import { ShareFlow } from "./flows/sharing";
import { suppressOverlays } from "./flows/modal-helper";
import { AdvisoryHelper } from "./flows/advisory";
import { ComplianceFlow } from "./flows/compliance";
import { WebhookFlow } from "./flows/webhook";
import { LabelFlow } from "./flows/label";

export enum DevGuardNavigationLevel {
  Root = ".level-root",
  Organization = ".level-organization",
  Group = ".level-group",
  Repo = ".level-repo",
}

export class DevGuardPOM {
  readonly devGuardDomain = envConfig.devGuard.domain;

  constructor(public page: Page) {
    LoggingAnalyzer.attach(page);
    // page.on("close", () => expect(loggingAnalyzer.logs).toEqual([])); // todo!!
  }

  auth(): AuthFlow {
    return new AuthFlow(this.page, this.devGuardDomain);
  }

  org(): OrgFlow {
    return new OrgFlow(this.page);
  }

  group(): GroupFlow {
    return new GroupFlow(this.page);
  }

  repo(): RepoFlow {
    return new RepoFlow(this.page);
  }

  setup(): SetupFlow {
    return new SetupFlow(this.page);
  }

  vuln(): VulnFlow {
    return new VulnFlow(this.page);
  }

  artifacts(): ArtifactFlow {
    return new ArtifactFlow(this.page);
  }

  sharing(): ShareFlow {
    return new ShareFlow(this.page);
  }

  advisory(): AdvisoryHelper {
    return new AdvisoryHelper(this.page);
  }

  compliance(): ComplianceFlow {
    return new ComplianceFlow(this.page);
  }

  webhook(): WebhookFlow {
    return new WebhookFlow(this.page);
  }

  label(): LabelFlow {
    return new LabelFlow(this.page);
  }

  async loadDevGuard() {
    await suppressOverlays(this.page);
    await goto(this.page, this.devGuardDomain);
    await this.verifyOnDevGuardURL();
  }

  async loadDevGuardNoSuppress() {
    await goto(this.page, this.devGuardDomain);
    await this.verifyOnDevGuardURL();
  }

  async verifyOnDevGuardURL() {
    await expect(this.page).toHaveURL(new RegExp(`^${this.devGuardDomain}/`), {
      timeout: 15_000,
    });
  }

  async getCurrentDevGuardURL() {
    return this.devGuardDomain;
  }

  async verifyOnDevGuardLoginURL() {
    await expect(this.page).toHaveURL(
      new RegExp(`^${this.devGuardDomain}/login`),
      { timeout: 15_000 },
    );
  }

  async loadAndRegister() {
    await this.loadDevGuard();
    await this.registerNewUser();
  }

  async registerNewUser() {
    const username = envConfig.devGuard.uniqueUsername();
    const email = envConfig.devGuard.uniqueEMail();
    console.log(`Registering new user ${username}`);
    await this.auth().registerWithEmailAndPassword(
      email,
      username,
      envConfig.devGuard.password,
    );
    // registration is submitted via fetch; wait for the redirect to /setup so the
    // session cookie is set before callers navigate away and abort the request
    await this.page
      .getByTestId("org-name-label")
      .waitFor({ state: "visible", timeout: 30_000 });
  }

  async setupSbomUpload(sbomFile: string = "sbom.json") {
    const inputFile = path.isAbsolute(sbomFile)
      ? sbomFile
      : path.join(__dirname, "../../assets/", sbomFile);
    await this.setup().uploadSbomFile(inputFile);
  }

  async createTestOrganizationGroupAndRepo(options?: {
    orgName?: string;
    groupName?: string;
    repoName?: string;
  }) {
    const orgName = options?.orgName ?? `Test Org ${Date.now()}`;
    const groupName = options?.groupName ?? `Test Group ${Date.now()}`;
    const repoName = options?.repoName ?? `Test Repo ${Date.now()}`;

    await this.org().createOrganization(orgName);
    await this.group().createGroup(
      groupName,
      "Test Group that contains very important projects!",
    );
    await this.repo().createGitHubRepo(
      repoName,
      "This repo contains top secret information.",
    );

    return { orgName, groupName, repoName };
  }
}
