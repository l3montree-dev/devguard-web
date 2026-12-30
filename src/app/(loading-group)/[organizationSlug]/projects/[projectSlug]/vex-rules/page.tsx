// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import VexSourcesPage from "@/components/vex-rules/VexSourcesPage";
import { useActiveProject } from "@/hooks/useActiveProject";
import { useProjectScope } from "@/hooks/useProjectScope";

export default function ProjectVexRulesPage() {
  const scope = useProjectScope();
  const { name } = useActiveProject();

  return (
    <VexSourcesPage scope={{ level: "project", ...scope }} contextName={name} />
  );
}
