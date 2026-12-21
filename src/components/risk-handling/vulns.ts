// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { VulnWithCVE } from "@/types/view/vuln";
import { isDirectDependencyUpdateAvailable } from "../Quickfix";

// A package is selected as a whole, its vulns are not loaded until it is expanded.
export interface VulnSelection {
  isSelected: (id: string, packageName: string) => boolean;
  toggle: (ids: string[], packageName: string) => void;
  packageState: (packageName: string) => boolean | "indeterminate";
  togglePackage: (packageName: string) => void;
}

export const hasOpenQuickfix = (vuln: VulnWithCVE) =>
  vuln.state !== "fixed" && isDirectDependencyUpdateAvailable(vuln);

export const selectableIds = (vulns: VulnWithCVE[]) =>
  vulns.flatMap((vuln) => (vuln.state === "fixed" ? [] : [vuln.id]));
