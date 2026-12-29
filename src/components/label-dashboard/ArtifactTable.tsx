// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import ClearableInput from "@/components/common/ClearableInput";
import CustomPagination from "@/components/common/CustomPagination";
import PackageTable from "@/components/package-table/PackageTable";
import {
  projectTreeUrls,
  useProjectTreeRoot,
  type ProjectTreeScope,
} from "@/hooks/useProjectTree";
import { useSortableColumns } from "@/hooks/useSortableColumns";
import type { GroupWithItems } from "@/types/view/group";
import {
  sumVulnCounts,
  type ArtifactStatistics,
  type ArtifactTreeNode,
} from "@/utils/labelStatistics";
import { debounce } from "lodash";
import { useMemo, useState, type FunctionComponent } from "react";
import { ProjectTreeRoot, type ProjectTree } from "./ProjectTreeRows";
import VulnCountCells from "./VulnCountCells";

const TREE_PATH = "/stats/label-statistics/";
const ROOT_PAGE_SIZE = 20;
interface Props extends ProjectTreeScope {
  mode: "risk" | "cvss";
}

const ArtifactTable: FunctionComponent<Props> = ({ mode, ...scope }) => {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        setSearch(value.trim());
        setPage(1);
      }, 500),
    [setPage, setSearch],
  );
  const criticalField = mode === "risk" ? "critical" : "criticalCvss";
  const { sort: selectedSort, sortableColumns } = useSortableColumns(
    [
      { header: "Name" },
      { header: "Open", className: "w-[160px]", sortField: criticalField },
      {
        header: "Known exploited",
        className: "w-[180px]",
        sortField: "knownExploitedVulns",
      },
      { header: "Fixable", className: "w-[120px]", sortField: "fixable" },
      {
        header: "Quick fix",
        className: "w-[130px]",
        sortField: "quickFixable",
      },
    ],
    () => setPage(1),
  );
  const sort = selectedSort ?? {
    field: criticalField,
    direction: "desc" as const,
  };
  const query = search ? { search } : undefined;
  const { data, error } = useProjectTreeRoot<
    ArtifactTreeNode | GroupWithItems<ArtifactStatistics>
  >(
    projectTreeUrls(TREE_PATH, scope, {
      query,
      sort,
      pageSize: ROOT_PAGE_SIZE,
    }),
    scope,
    page,
  );
  const tree: ProjectTree<ArtifactTreeNode, ArtifactStatistics> = {
    scope,
    urls: projectTreeUrls(TREE_PATH, scope, { query, sort }),
    columnCount: sortableColumns.length,
    nodeCells: (node) => <VulnCountCells counts={node} mode={mode} />,
    refCells: ({ items }) => (
      <VulnCountCells counts={sumVulnCounts(items)} mode={mode} />
    ),
    artifactCells: ([artifact]) => (
      <VulnCountCells counts={artifact} mode={mode} />
    ),
  };

  return (
    <div>
      <div className="mb-4 flex">
        <ClearableInput
          value={searchInput}
          onChange={(value) => {
            setSearchInput(value);
            debouncedSearch(value);
          }}
          placeholder="Search for artifacts..."
          label="Search for artifacts"
        />
      </div>
      {error ? (
        <p className="text-sm text-muted-foreground">
          Failed to load the artifacts. Please try again later.
        </p>
      ) : data?.total === 0 ? (
        <p className="text-sm text-muted-foreground">No artifacts found.</p>
      ) : (
        <>
          <PackageTable columns={sortableColumns} isLoading={!data}>
            {data && <ProjectTreeRoot tree={tree} level={data} />}
          </PackageTable>
          {data && (
            <div className="mt-4">
              <CustomPagination {...data} onPageChange={setPage} />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ArtifactTable;
