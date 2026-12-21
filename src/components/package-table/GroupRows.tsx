// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGroupChildren } from "@/hooks/useGroupChildren";
import type { Group, GroupWithItems } from "@/types/view/group";
import { useState, type MouseEvent, type ReactNode } from "react";
import LeafRow from "./LeafRow";
import PackageRow from "./PackageRow";
import VulnRow from "./VulnRow";

const CHILD_PAGE_SIZE = 10;

type Plural = [one: string, many: string];

export const countLabel = ([one, many]: Plural, count: number) =>
  `${count} ${count === 1 ? one : many}`;

export const groupChildrenUrl = (
  path: string,
  query: URLSearchParams,
  keyParam: string,
  key: string,
  page: number,
) => {
  const childQuery = new URLSearchParams(query);
  childQuery.set(keyParam, key);
  childQuery.set("page", String(page));
  childQuery.set("pageSize", String(CHILD_PAGE_SIZE));
  return `${path}?${childQuery.toString()}`;
};

// Without cells the name cell spans the whole row.
interface RowParts {
  checkbox?: ReactNode;
  badges?: ReactNode;
  cells?: ReactNode;
}

export interface GroupRowParts extends RowParts {
  name?: ReactNode;
}

export interface SubgroupRowParts extends RowParts {
  href?: string;
  // a subgroup which is not expandable opens href instead
  expandable?: boolean;
}

interface Config<T> {
  columnCount: number;
  childrenUrl: (groupKey: string, page: number) => string;
  countLabel?: Plural;
  renderGroup?: (group: Group) => GroupRowParts;
  // set when the children of a group are subgroups with items, otherwise they are items
  subgroup?: {
    countLabel?: Plural;
    emptyName: string;
    render?: (
      subgroup: GroupWithItems<T>,
      groupKey: string,
    ) => SubgroupRowParts;
  };
  renderItem: (item: T, groupKey: string) => ReactNode;
  itemKey: (item: T) => string;
  onItemClick?: (item: T, event: MouseEvent) => void;
  itemTestId?: string;
}

interface Props<T> extends Config<T> {
  groups: Group[];
}

const countBadge = (label: Plural | undefined, count: number) =>
  label && <Badge variant="outline">{countLabel(label, count)}</Badge>;

const ItemRow = <T,>({
  item,
  groupKey,
  shallow,
  config,
}: {
  item: T;
  groupKey: string;
  shallow: boolean;
  config: Config<T>;
}) => (
  <LeafRow
    testId={config.itemTestId}
    shallow={shallow}
    onClick={
      config.onItemClick && ((event) => config.onItemClick?.(item, event))
    }
  >
    {config.renderItem(item, groupKey)}
  </LeafRow>
);

const ChildrenPage = <T,>({
  url,
  page,
  groupKey,
  onShowMore,
  config,
}: {
  url: string;
  page: number;
  groupKey: string;
  // only the last loaded page offers the next one
  onShowMore?: () => void;
  config: Config<T>;
}) => {
  const { data, isLoading } = useGroupChildren<T>(url);
  const { subgroup, columnCount } = config;

  if (isLoading || !data) {
    return Array.from({ length: 3 }).map((_, row) => (
      <tr key={row} className="border-b border-border">
        <td className="px-4 py-3 pl-10" colSpan={columnCount}>
          <Skeleton className="h-4 w-full" />
        </td>
      </tr>
    ));
  }

  const remaining = data.total - page * data.pageSize;

  return (
    <>
      {subgroup
        ? (data.data as GroupWithItems<T>[]).map((child) => {
            const parts = subgroup.render?.(child, groupKey) ?? {};
            return (
              <VulnRow
                key={child.key}
                name={child.key || subgroup.emptyName}
                href={parts.href}
                colSpan={parts.cells ? undefined : columnCount}
                checkbox={parts.checkbox}
                badges={
                  <>
                    {countBadge(subgroup.countLabel, child.total)}
                    {parts.badges}
                  </>
                }
                cells={parts.cells}
              >
                {(parts.expandable ?? true)
                  ? child.items.map((item) => (
                      <ItemRow
                        key={config.itemKey(item)}
                        item={item}
                        groupKey={groupKey}
                        shallow={false}
                        config={config}
                      />
                    ))
                  : undefined}
              </VulnRow>
            );
          })
        : (data.data as T[]).map((item) => (
            <ItemRow
              key={config.itemKey(item)}
              item={item}
              groupKey={groupKey}
              shallow
              config={config}
            />
          ))}
      {onShowMore && remaining > 0 && (
        <tr
          className="cursor-pointer border-b border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          onClick={onShowMore}
        >
          <td className="px-4 py-3 pl-10" colSpan={columnCount}>
            Show more ({remaining} remaining)
          </td>
        </tr>
      )}
    </>
  );
};

const GroupRow = <T,>({
  group,
  index,
  config,
}: {
  group: Group;
  index: number;
  config: Config<T>;
}) => {
  const [pageCount, setPageCount] = useState(1);
  const parts = config.renderGroup?.(group) ?? {};

  return (
    <PackageRow
      packageName={group.key}
      name={parts.name}
      index={index}
      colSpan={parts.cells ? undefined : config.columnCount}
      checkbox={parts.checkbox}
      badges={
        <>
          {countBadge(config.countLabel, group.total)}
          {parts.badges}
        </>
      }
      cells={parts.cells}
    >
      {Array.from({ length: pageCount }, (_, i) => (
        <ChildrenPage
          key={i}
          url={config.childrenUrl(group.key, i + 1)}
          page={i + 1}
          groupKey={group.key}
          onShowMore={
            i + 1 === pageCount
              ? () => setPageCount((count) => count + 1)
              : undefined
          }
          config={config}
        />
      ))}
    </PackageRow>
  );
};

// The rows of a PackageTable whose groups load their children page by page once expanded.
const GroupRows = <T,>({ groups, ...config }: Props<T>) => (
  <>
    {groups.map((group, index) => (
      <GroupRow key={group.key} group={group} index={index} config={config} />
    ))}
  </>
);

export default GroupRows;
