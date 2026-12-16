// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import LabelOverview from "@/components/label-dashboard/LabelOverview";
import { useActiveProject } from "@/hooks/useActiveProject";
import useDecodedParams from "@/hooks/useDecodedParams";
import type { FunctionComponent } from "react";

const ProjectOverview: FunctionComponent = () => {
  const { organizationSlug, projectSlug } = useDecodedParams() as {
    organizationSlug: string;
    projectSlug: string;
  };
  const project = useActiveProject();

  return (
    <LabelOverview
      orgSlug={organizationSlug}
      projectSlug={projectSlug}
      pageTitle={"Overview (" + project.name + ")"}
      title="Group Overview"
    />
  );
};

export default ProjectOverview;
