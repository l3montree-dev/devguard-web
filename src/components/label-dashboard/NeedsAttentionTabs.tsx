// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AttentionScope } from "@/hooks/useAttentionList";
import type { Group } from "@/types/view/group";
import {
  OUTDATED_AFTER_DAYS,
  type OutdatedArtifact,
} from "@/utils/labelStatistics";
import type { FunctionComponent } from "react";
import AttentionCount from "./AttentionCount";
import AttentionTable, { type AttentionColumn } from "./AttentionTable";
import KnownExploitedRows from "./KnownExploitedRows";
import MaliciousPackageRows from "./MaliciousPackageRows";
import OutdatedArtifactRows from "./OutdatedArtifactRows";

const KNOWN_EXPLOITED_PATH =
  "/stats/label-statistics/known-exploited-vulns/cves/";
const MALICIOUS_PACKAGES_PATH = "/stats/label-statistics/malicious-packages/";
const OUTDATED_ARTIFACTS_PATH = "/stats/label-statistics/outdated-artifacts/";

const knownExploitedColumns: AttentionColumn[] = [
  { header: "Vulnerability" },
  { header: "Risk", className: "w-[160px]", sortField: "maxRisk" },
  { header: "CVSS", className: "w-[130px]", sortField: "maxCvss" },
];

const maliciousPackageColumns: AttentionColumn[] = [
  { header: "Malicious package" },
];

const outdatedArtifactColumns: AttentionColumn[] = [
  { header: "Artifact" },
  { header: "Repository", className: "w-1/5" },
  { header: "Last SBOM", className: "w-40" },
];

const NeedsAttentionTabs: FunctionComponent<AttentionScope> = (scope) => (
  <Tabs defaultValue="known-exploited">
    <TabsList>
      <TabsTrigger value="known-exploited">
        Known exploited
        <AttentionCount scope={scope} path={KNOWN_EXPLOITED_PATH} />
      </TabsTrigger>
      <TabsTrigger value="malicious-packages">
        Malicious packages
        <AttentionCount scope={scope} path={MALICIOUS_PACKAGES_PATH} />
      </TabsTrigger>
      <TabsTrigger value="outdated-artifacts">
        Outdated artifacts
        <AttentionCount scope={scope} path={OUTDATED_ARTIFACTS_PATH} />
      </TabsTrigger>
    </TabsList>
    <TabsContent value="known-exploited" className="mt-4">
      <AttentionTable<Group>
        scope={scope}
        path={KNOWN_EXPLOITED_PATH}
        description="Open dependency vulnerabilities which are known to be exploited (CISA KEV or EUVD), grouped by CVE and artifact."
        emptyText="No known exploited vulnerabilities."
        columns={knownExploitedColumns}
        renderRows={(cves) => (
          <KnownExploitedRows
            {...scope}
            cves={cves}
            columnCount={knownExploitedColumns.length}
          />
        )}
      />
    </TabsContent>
    <TabsContent value="malicious-packages" className="mt-4">
      <AttentionTable<Group>
        scope={scope}
        path={MALICIOUS_PACKAGES_PATH}
        description="Known malicious packages in the dependencies, grouped by malicious package and artifact."
        emptyText="No malicious packages found."
        columns={maliciousPackageColumns}
        renderRows={(maliciousPackages) => (
          <MaliciousPackageRows
            {...scope}
            maliciousPackages={maliciousPackages}
            columnCount={maliciousPackageColumns.length}
          />
        )}
      />
    </TabsContent>
    <TabsContent value="outdated-artifacts" className="mt-4">
      <AttentionTable<OutdatedArtifact>
        scope={scope}
        path={OUTDATED_ARTIFACTS_PATH}
        description={`Artifacts without an SBOM for more than ${OUTDATED_AFTER_DAYS} days or never.`}
        emptyText="All artifacts are up to date."
        columns={outdatedArtifactColumns}
        renderRows={(artifacts) => (
          <OutdatedArtifactRows orgSlug={scope.orgSlug} artifacts={artifacts} />
        )}
      />
    </TabsContent>
  </Tabs>
);

export default NeedsAttentionTabs;
