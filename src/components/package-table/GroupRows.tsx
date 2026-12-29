// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Group, GroupWithItems } from "@/types/view/group";
import type { MouseEvent, ReactNode } from "react";
import CountBadge, { type Plural } from "./CountBadge";
import LazyPages from "./LazyPages";
import LeafRow from "./LeafRow";
import PackageRow from "./PackageRow";
import VulnRow from "./VulnRow";

const CHILD_PAGE_SIZE = 10;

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

interface SubgroupRowParts extends RowParts {
  href?: string;
  // a subgroup which is not expandable opens href instead
  expandable?: boolean;
}

interface Config<T> {
  columnCount: number;
  childrenUrl: (groupKey: string, page: number) => string;
  countLabel?: Plural;
  renderGroup?: (group: Group) => RowParts;
  subgroup: {
    countLabel?: Plural;
    emptyName?: string;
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

const GroupRow = <T,>({
  group,
  index,
  config,
}: {
  group: Group;
  index: number;
  config: Config<T>;
}) => {
  const { subgroup, columnCount, onItemClick } = config;
  const parts = config.renderGroup?.(group) ?? {};

  const renderSubgroup = (child: GroupWithItems<T>) => {
    const childParts = subgroup.render?.(child, group.key) ?? {};
    return (
      <VulnRow
        key={child.key}
        name={child.key || subgroup.emptyName}
        href={childParts.href}
        colSpan={childParts.cells ? undefined : columnCount}
        checkbox={childParts.checkbox}
        badges={
          <>
            {subgroup.countLabel && (
              <CountBadge label={subgroup.countLabel} count={child.total} />
            )}
            {childParts.badges}
          </>
        }
        cells={childParts.cells}
      >
        {(childParts.expandable ?? true)
          ? child.items.map((item) => (
              <LeafRow
                key={config.itemKey(item)}
                testId={config.itemTestId}
                onClick={onItemClick && ((event) => onItemClick(item, event))}
              >
                {config.renderItem(item, group.key)}
              </LeafRow>
            ))
          : undefined}
      </VulnRow>
    );
  };

  return (
    <PackageRow
      packageName={group.key}
      index={index}
      colSpan={parts.cells ? undefined : columnCount}
      checkbox={parts.checkbox}
      badges={
        <>
          {config.countLabel && (
            <CountBadge label={config.countLabel} count={group.total} />
          )}
          {parts.badges}
        </>
      }
      cells={parts.cells}
    >
      <LazyPages<GroupWithItems<T>>
        pageUrl={(page) => config.childrenUrl(group.key, page)}
        depth={1}
        columnCount={columnCount}
        renderRows={(page) => page.data.map(renderSubgroup)}
      />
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
