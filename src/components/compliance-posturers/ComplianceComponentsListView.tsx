// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import type { ComplianceScope } from "@/services/compliancePostureService";
import Page from "@/components/Page";
import Section from "@/components/common/Section";

import type { FunctionComponent } from "react";
import InfoTooltip from "../common/InfoTooltip";
import { OSCAL_COMPONENT_EXPLANATION } from "./oscalGlossary";
import { usePathname, useRouter } from "next/navigation";
import ComplianceComponentsPanel from "./ComplianceComponentsPanel";

interface Props {
  scope: ComplianceScope;
  contextName: string;
}

const ComplianceComponentsListView: FunctionComponent<Props> = ({
  scope,
  contextName,
}) => {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Page title={"Compliance Components (" + contextName + ")"}>
      <Section
        forceVertical
        primaryHeadline
        Title={
          <span className="flex flex-row items-center gap-1.5">
            Compliance Components
            <InfoTooltip>{OSCAL_COMPONENT_EXPLANATION}</InfoTooltip>
          </span>
        }
        description="Attach a component to a control from that control's details page to record its implementation status."
        className="mb-4 mt-4"
      >
        <ComplianceComponentsPanel
          scope={scope}
          onOpenComponent={(id) => router.push(`${pathname}/${id}`)}
        />
      </Section>
    </Page>
  );
};

export default ComplianceComponentsListView;
