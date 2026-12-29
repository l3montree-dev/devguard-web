// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import HierarchyIcon from "@/components/common/HierarchyIcon";
import Purl from "@/components/common/Purl";
import CountBadge from "@/components/package-table/CountBadge";
import LazyPages from "@/components/package-table/LazyPages";
import VulnRow from "@/components/package-table/VulnRow";
import {
  scopedAsset,
  type AssetPath,
  type ProjectTreeScope,
  type ProjectTreeUrls,
} from "@/hooks/useProjectTree";
import type { Group, GroupWithItems } from "@/types/view/group";
import type { Paged } from "@/types/view/pagination";
import { purlWithVersion } from "@/utils/common";
import {
  artifactHref,
  assetHref,
  projectHref,
  refHref,
  type ArtifactStatistics,
  type ProjectTreeNode,
  type RefLocation,
} from "@/utils/labelStatistics";
import { groupBy } from "lodash";
import { GitBranchIcon, TagIcon } from "lucide-react";
import type { ReactNode } from "react";

const PLAIN_BACKGROUND = "hover:bg-muted/50";
const REF_BACKGROUND = "bg-muted/40 hover:bg-muted/60";
const ARTIFACT_BACKGROUND = "bg-muted/80 hover:bg-muted";

type ArtifactLocation = RefLocation &
  Pick<
    ArtifactStatistics,
    "artifactName" | "assetVersionName" | "assetVersionType"
  >;

interface RefTree<TItem extends ArtifactLocation> {
  scope: ProjectTreeScope;
  urls: ProjectTreeUrls;
  columnCount: number;
  refCells?: (ref: GroupWithItems<TItem>) => ReactNode;
  artifactCells?: (items: TItem[]) => ReactNode;
  renderPackage?: (item: TItem) => {
    purl: string;
    href: string;
    cells?: ReactNode;
  };
}

export interface ProjectTree<
  TNode extends ProjectTreeNode,
  TItem extends ArtifactLocation,
> extends RefTree<TItem> {
  nodeCells?: (node: TNode) => ReactNode;
}

const ArtifactRows = <TItem extends ArtifactLocation>({
  tree,
  depth,
  items,
}: {
  tree: RefTree<TItem>;
  depth: number;
  items: TItem[];
}) => {
  const { scope, artifactCells, renderPackage } = tree;
  // artifact names are unique per ref
  const artifacts = Object.entries(groupBy(items, "artifactName"));

  return artifacts.map(([artifactName, artifactItems]) => (
    <VulnRow
      key={artifactName}
      background={ARTIFACT_BACKGROUND}
      depth={depth}
      defaultExpanded={artifacts.length === 1}
      name={
        <Purl
          purl={purlWithVersion(
            artifactName,
            artifactItems[0].assetVersionName,
          )}
        />
      }
      href={artifactHref(scope.orgSlug, artifactItems[0])}
      badges={
        renderPackage && (
          <CountBadge
            label={["package", "packages"]}
            count={artifactItems.length}
          />
        )
      }
      cells={artifactCells?.(artifactItems)}
    >
      {renderPackage &&
        artifactItems.map((item) => {
          const { purl, href, cells } = renderPackage(item);
          return (
            <VulnRow
              key={purl}
              background={ARTIFACT_BACKGROUND}
              depth={depth + 1}
              name={<Purl purl={purl} />}
              href={href}
              cells={cells}
            />
          );
        })}
    </VulnRow>
  ));
};

const RefRows = <TItem extends ArtifactLocation>({
  tree,
  depth,
  level,
}: {
  tree: RefTree<TItem>;
  depth: number;
  level: Paged<GroupWithItems<TItem>>;
}) =>
  level.data.map((ref) => {
    const [first] = ref.items;
    const Icon = first.assetVersionType === "tag" ? TagIcon : GitBranchIcon;
    return (
      <VulnRow
        key={ref.key}
        icon={<Icon className="h-4 w-4 shrink-0 text-muted-foreground" />}
        background={REF_BACKGROUND}
        depth={depth}
        defaultExpanded={level.total === 1}
        name={first.assetVersionName}
        href={refHref(tree.scope.orgSlug, first)}
        badges={
          <CountBadge label={["artifact", "artifacts"]} count={ref.total} />
        }
        cells={tree.refCells?.(ref)}
      >
        <ArtifactRows tree={tree} depth={depth + 1} items={ref.items} />
      </VulnRow>
    );
  });

const NodeRows = <
  TNode extends ProjectTreeNode,
  TItem extends ArtifactLocation,
>({
  tree,
  depth,
  isRoot,
  level,
}: {
  tree: ProjectTree<TNode, TItem>;
  depth: number;
  isRoot: boolean;
  level: Paged<TNode>;
}) =>
  level.data.map((node) => {
    const { orgSlug, projectSlug } = tree.scope;
    const isAsset = node.type === "asset";
    const groupType = isRoot && !projectSlug ? "group" : "subgroup";
    const asset = { projectSlug: node.projectSlug, assetSlug: node.slug };
    return (
      <VulnRow
        key={node.id}
        icon={<HierarchyIcon type={isAsset ? "asset" : groupType} small />}
        background={PLAIN_BACKGROUND}
        depth={depth}
        defaultExpanded={level.total === 1}
        name={node.name}
        href={
          isAsset ? assetHref(orgSlug, asset) : projectHref(orgSlug, node.slug)
        }
        badges={
          isAsset ? (
            <CountBadge label={["ref", "refs"]} count={node.numAssetVersions} />
          ) : (
            <CountBadge
              label={["repository", "repositories"]}
              count={node.numAssets}
            />
          )
        }
        cells={tree.nodeCells?.(node)}
      >
        <TreeLevel
          tree={tree}
          depth={depth + 1}
          asset={isAsset ? asset : null}
          parentId={node.id}
        />
      </VulnRow>
    );
  });

// keeps the expanded rows open while a changed sort is loading
const SWR_CONFIG = { keepPreviousData: true, revalidateOnFocus: false };

const TreeLevel = <
  TNode extends ProjectTreeNode,
  TItem extends ArtifactLocation,
>({
  tree,
  depth,
  asset,
  parentId,
}: {
  tree: ProjectTree<TNode, TItem>;
  depth: number;
  asset: AssetPath | null;
  parentId?: string;
}) => {
  const { urls, columnCount } = tree;
  const pages = { depth, columnCount, swrConfig: SWR_CONFIG };
  return asset ? (
    <LazyPages<GroupWithItems<TItem>>
      {...pages}
      pageUrl={(page) => urls.refs(asset, page)}
      renderRows={(level) => (
        <RefRows tree={tree} depth={depth} level={level} />
      )}
    />
  ) : (
    <LazyPages<TNode>
      {...pages}
      pageUrl={(page) => urls.nodes(page, parentId)}
      renderRows={(level) => (
        <NodeRows tree={tree} depth={depth} isRoot={!parentId} level={level} />
      )}
    />
  );
};

export const ProjectTreeGroupRow = <
  TNode extends ProjectTreeNode,
  TItem extends ArtifactLocation,
>({
  group,
  name = group.key,
  cells,
  tree,
}: {
  group: Group;
  name?: ReactNode;
  cells?: ReactNode;
  tree: ProjectTree<TNode, TItem>;
}) => (
  <VulnRow
    depth={0}
    background={PLAIN_BACKGROUND}
    name={name}
    badges={
      <CountBadge label={["artifact", "artifacts"]} count={group.total} />
    }
    cells={cells}
  >
    <TreeLevel tree={tree} depth={1} asset={scopedAsset(tree.scope)} />
  </VulnRow>
);

export const ProjectTreeRoot = <
  TNode extends ProjectTreeNode,
  TItem extends ArtifactLocation,
>({
  tree,
  level,
}: {
  tree: ProjectTree<TNode, TItem>;
  level: Paged<TNode | GroupWithItems<TItem>>;
}) =>
  scopedAsset(tree.scope) ? (
    <RefRows
      tree={tree}
      depth={0}
      level={level as Paged<GroupWithItems<TItem>>}
    />
  ) : (
    <NodeRows tree={tree} depth={0} isRoot level={level as Paged<TNode>} />
  );
