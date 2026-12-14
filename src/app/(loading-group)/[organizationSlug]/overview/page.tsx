// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import LabelOverview from "@/components/label-dashboard/LabelOverview";
import { useActiveOrg } from "@/hooks/useActiveOrg";
import type { FunctionComponent } from "react";

const OrganizationOverview: FunctionComponent = () => {
  const activeOrg = useActiveOrg();

  return (
    <LabelOverview
      orgSlug={activeOrg.slug}
      pageTitle={"Overview (" + activeOrg.name + ")"}
      title="Organization Overview"
    />
  );
};

export default OrganizationOverview;
