// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import GroupRows from "@/components/package-table/GroupRows";
import type { AttentionScope } from "@/hooks/useAttentionList";
import { labelListUrl } from "@/hooks/useLabelStatistics";
import type { Group } from "@/types/view/group";
import {
  artifactHref,
  artifactSearchHref,
  type MaliciousComponent,
} from "@/utils/labelStatistics";
import type { FunctionComponent } from "react";
import ArtifactLabel from "./ArtifactLabel";
import PurlLinkCell from "./PurlLinkCell";

interface Props extends AttentionScope {
  maliciousPackages: Group[];
  columnCount: number;
}

const MaliciousPackageRows: FunctionComponent<Props> = ({
  orgSlug,
  projectSlug,
  assetSlug,
  labels,
  maliciousPackages,
  columnCount,
}) => (
  <GroupRows<MaliciousComponent>
    groups={maliciousPackages}
    columnCount={columnCount}
    childrenUrl={(maliciousPackageID, page) =>
      labelListUrl("/stats/label-statistics/malicious-packages/artifacts/", {
        organization: orgSlug,
        projectSlug,
        assetSlug,
        labels,
        page,
        pageSize: 10,
        query: { maliciousPackage: maliciousPackageID },
      })
    }
    countLabel={["artifact", "artifacts"]}
    renderGroup={(maliciousPackage) => ({
      name: <span className="font-medium">{maliciousPackage.key}</span>,
    })}
    subgroup={{
      countLabel: ["package", "packages"],
      render: ({ items: [component] }) => ({
        name: <ArtifactLabel {...component} />,
        href: artifactHref(orgSlug, component),
      }),
    }}
    renderItem={(component) => (
      <PurlLinkCell
        href={artifactSearchHref(
          orgSlug,
          component,
          "dependencies",
          component.component.replace(/^pkg:/, ""),
        )}
        purl={component.component}
      />
    )}
    itemKey={(component) => `${component.component}/${component.artifactId}`}
  />
);

export default MaliciousPackageRows;
