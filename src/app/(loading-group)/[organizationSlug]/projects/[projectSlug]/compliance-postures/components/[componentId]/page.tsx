// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import ComplianceComponentDetailView from "@/components/compliance-posturers/ComplianceComponentDetailView";
import useDecodedParams from "@/hooks/useDecodedParams";
import { useActiveProject } from "@/hooks/useActiveProject";

const Index = () => {
  const { organizationSlug, projectSlug, componentId } = useDecodedParams() as {
    componentId: string;
    organizationSlug: string;
    projectSlug: string;
  };

  const project = useActiveProject();
  const projectName = project.name;

  const scope = {
    level: "project",
    organization: organizationSlug,
    projectSlug,
  } as const;

  return (
    <ComplianceComponentDetailView
      scope={scope}
      componentId={componentId}
      contextName={projectName}
    />
  );
};

export default Index;
