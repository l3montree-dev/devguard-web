// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import Page from "@/components/Page";
import Section from "@/components/common/Section";
import { isAdmin, useCurrentUserRole } from "@/hooks/useUserRole";
import { useVexDatasets } from "@/hooks/useVexRules";
import type { ConfigScope } from "@/services/configFileService";
import { useState, type FunctionComponent } from "react";
import VexSourcesBrowser from "./VexSourcesBrowser";
import VexUploadModal from "./VexUploadModal";

interface Props {
  scope: Exclude<ConfigScope, { level: "asset" }>;
  contextName: string;
}

const VexSourcesPage: FunctionComponent<Props> = ({ scope, contextName }) => {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const canSeeDatasets = isAdmin(useCurrentUserRole());
  const { mutate } = useVexDatasets(canSeeDatasets ? scope : null);

  return (
    <Page title={`VEX Rules (${contextName})`}>
      <Section
        primaryHeadline
        forceVertical
        title="VEX Rules"
        description="VEX rules decide how vulnerabilities are handled. The sources added here are inherited by every repository below."
      >
        <VexSourcesBrowser
          scope={scope}
          onSourcesChanged={() => mutate()}
          onAddSource={() => setUploadDialogOpen(true)}
          showDatasets={canSeeDatasets}
        />
      </Section>
      <VexUploadModal
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        scope={scope}
        onSourceAdded={() => mutate()}
      />
    </Page>
  );
};

export default VexSourcesPage;
