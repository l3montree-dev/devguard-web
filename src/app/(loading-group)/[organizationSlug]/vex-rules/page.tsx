// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import VexSourcesPage from "@/components/vex-rules/VexSourcesPage";
import { useActiveOrg } from "@/hooks/useActiveOrg";

export default function OrgVexRulesPage() {
  const { slug, name } = useActiveOrg();

  return (
    <VexSourcesPage
      scope={{ level: "organization", organization: slug }}
      contextName={name}
    />
  );
}
