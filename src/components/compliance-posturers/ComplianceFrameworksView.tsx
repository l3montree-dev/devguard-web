// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import Page from "@/components/Page";
import Section from "@/components/common/Section";
import type { ComplianceScope } from "@/services/compliancePostureService";
import type { FunctionComponent } from "react";
import CatalogPanel from "./CatalogPanel";

interface Props {
  scope: ComplianceScope;
  contextName: string;
}

const ComplianceFrameworksView: FunctionComponent<Props> = ({
  scope,
  contextName,
}) => (
  <Page title={"Compliance Frameworks (" + contextName + ")"}>
    <Section
      forceVertical
      primaryHeadline
      title="Frameworks"
      description="Frameworks are OSCAL catalogs. Every control of an activated framework is tracked as a compliance posture."
      className="mb-4 mt-4"
    >
      <CatalogPanel scope={scope} />
    </Section>
  </Page>
);

export default ComplianceFrameworksView;
