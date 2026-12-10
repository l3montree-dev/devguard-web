// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import ComplianceComponentDetailView from "@/components/compliance-posturers/ComplianceComponentDetailView";
import useDecodedParams from "@/hooks/useDecodedParams";
import { useActiveOrg } from "@/hooks/useActiveOrg";

const Index = () => {
  const { organizationSlug, componentId } = useDecodedParams() as {
    componentId: string;
    organizationSlug: string;
  };

  const activeOrg = useActiveOrg();
  const orgName = activeOrg.name;

  const scope = {
    level: "organization",
    organization: organizationSlug,
  } as const;

  return (
    <ComplianceComponentDetailView
      scope={scope}
      componentId={componentId}
      contextName={orgName}
    />
  );
};

export default Index;
