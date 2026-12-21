// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { VulnWithCVE } from "@/types/view/vuln";
import { isDirectDependencyUpdateAvailable } from "../Quickfix";

export interface VulnSelection {
  ids: Set<string>;
  toggle: (ids: string[]) => void;
}

export const hasOpenQuickfix = (vuln: VulnWithCVE) =>
  vuln.state !== "fixed" && isDirectDependencyUpdateAvailable(vuln);

export const isExploited = (vuln: VulnWithCVE) =>
  Boolean(vuln.cve?.cisaExploitAdd || vuln.cve?.euvdExploitAdd);

export const selectableIds = (vulns: VulnWithCVE[]) =>
  vulns.flatMap((vuln) => (vuln.state === "fixed" ? [] : [vuln.id]));
