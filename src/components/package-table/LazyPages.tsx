// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Skeleton } from "@/components/ui/skeleton";
import { useGroupChildren } from "@/hooks/useGroupChildren";
import type { Paged } from "@/types/view/pagination";
import { classNames } from "@/utils/common";
import { useState, type ReactNode } from "react";
import type { SWRConfiguration } from "swr";
import { rowIndent } from "./VulnRow";

interface FullWidthRowProps {
  depth: number;
  columnCount: number;
  onClick?: () => void;
  children: ReactNode;
}

const FullWidthRow = ({
  depth,
  columnCount,
  onClick,
  children,
}: FullWidthRowProps) => (
  <tr
    className={classNames(
      "border-b border-border text-muted-foreground",
      onClick && "cursor-pointer hover:bg-muted/50 hover:text-foreground",
    )}
    onClick={onClick}
  >
    <td className="py-3 pr-4" style={rowIndent(depth)} colSpan={columnCount}>
      {children}
    </td>
  </tr>
);

interface Props<T> {
  pageUrl: (page: number) => string;
  depth: number;
  columnCount: number;
  swrConfig?: SWRConfiguration;
  renderRows: (page: Paged<T>) => ReactNode;
}

const LazyPage = <T,>({
  page,
  onShowMore,
  pageUrl,
  depth,
  columnCount,
  swrConfig,
  renderRows,
}: Props<T> & { page: number; onShowMore?: () => void }) => {
  const { data, error } = useGroupChildren<T>(pageUrl(page), swrConfig);

  if (!data) {
    return (
      <FullWidthRow depth={depth} columnCount={columnCount}>
        {error ? (
          "Failed to load. Please try again later."
        ) : (
          <Skeleton className="h-4 w-full" />
        )}
      </FullWidthRow>
    );
  }

  const remaining = data.total - page * data.pageSize;
  return (
    <>
      {renderRows(data)}
      {onShowMore && remaining > 0 && (
        <FullWidthRow
          depth={depth}
          columnCount={columnCount}
          onClick={onShowMore}
        >
          <button type="button">Show more ({remaining} remaining)</button>
        </FullWidthRow>
      )}
    </>
  );
};

const LazyPages = <T,>(props: Props<T>) => {
  const [pageCount, setPageCount] = useState(1);
  return Array.from({ length: pageCount }, (_, i) => (
    <LazyPage<T>
      key={i}
      page={i + 1}
      onShowMore={
        i + 1 === pageCount ? () => setPageCount(pageCount + 1) : undefined
      }
      {...props}
    />
  ));
};

export default LazyPages;
