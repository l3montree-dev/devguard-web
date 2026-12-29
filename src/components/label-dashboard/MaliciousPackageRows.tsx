// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { AttentionScope } from "@/hooks/useAttentionList";
import { projectTreeUrls } from "@/hooks/useProjectTree";
import type { Group } from "@/types/view/group";
import {
  artifactSearchHref,
  type MaliciousComponent,
  type ProjectTreeNode,
} from "@/utils/labelStatistics";
import type { FunctionComponent } from "react";
import { ProjectTreeGroupRow, type ProjectTree } from "./ProjectTreeRows";

interface Props extends AttentionScope {
  path: string;
  maliciousPackages: Group[];
  columnCount: number;
}

const MaliciousPackageRows: FunctionComponent<Props> = ({
  path,
  maliciousPackages,
  columnCount,
  ...scope
}) =>
  maliciousPackages.map((maliciousPackage) => {
    const tree: ProjectTree<ProjectTreeNode, MaliciousComponent> = {
      scope,
      urls: projectTreeUrls(path, scope, {
        query: { maliciousPackage: maliciousPackage.key },
      }),
      columnCount,
      renderPackage: (component) => ({
        purl: component.component,
        href: artifactSearchHref(
          scope.orgSlug,
          component,
          "dependencies",
          component.component.replace(/^pkg:/, ""),
        ),
      }),
    };
    return (
      <ProjectTreeGroupRow
        key={maliciousPackage.key}
        group={maliciousPackage}
        tree={tree}
      />
    );
  });

export default MaliciousPackageRows;
