// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { test as setup } from "@playwright/test";
import path from "path";
import fs from "fs";
import { DevGuardPOM } from "./pom/devguard";
import { storageStateFor } from "../../playwright.config";

setup("authenticate", async ({ page, browserName }) => {
  const authFile = storageStateFor(browserName);
  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  const devguardPOM = new DevGuardPOM(page);
  // loadAndRegister waits for the org creation UI, so the session is established
  await devguardPOM.loadAndRegister();
  await page.context().storageState({ path: authFile });
});
