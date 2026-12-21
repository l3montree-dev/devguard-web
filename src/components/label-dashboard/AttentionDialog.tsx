// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import CustomPagination from "@/components/common/CustomPagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useLabelList } from "@/hooks/useLabelStatistics";
import { debounce } from "lodash";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import AttentionEntryList, { type AttentionEntry } from "./AttentionEntryList";

const PAGE_SIZE = 10;

export interface AttentionSource<T> {
  orgSlug: string;
  projectSlug?: string;
  labels: string[];
  path: string;
  toEntry: (item: T) => AttentionEntry;
  // replaces the entry list in the dialog, e.g. by a table with more detail
  renderItems?: (items: T[], search: string) => ReactNode;
}

interface Props<T> extends AttentionSource<T> {
  title: string;
  description: string;
}

const AttentionDialog = <T,>({
  title,
  description,
  orgSlug,
  projectSlug,
  labels,
  path,
  toEntry,
  renderItems,
}: Props<T>) => {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data, error } = useLabelList<T>(open ? path : null, {
    organization: orgSlug,
    projectSlug,
    labels,
    search,
    page,
    pageSize: PAGE_SIZE,
  });

  const handleSearchChange = useMemo(
    () =>
      debounce((value: string) => {
        setSearch(value.trim());
        setPage(1);
      }, 500),
    [],
  );

  useEffect(() => handleSearchChange.cancel, [handleSearchChange]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="shrink-0 text-sm !text-muted-foreground">
          See all
        </button>
      </DialogTrigger>
      <DialogContent
        setOpen={setOpen}
        className={renderItems ? "max-w-5xl" : "max-w-2xl"}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Input
          placeholder="Search"
          defaultValue={search}
          onChange={(event) => handleSearchChange(event.target.value)}
        />
        {error ? (
          <p className="text-sm text-muted-foreground">
            Failed to load. Please try again later.
          </p>
        ) : !data ? (
          <Skeleton className="h-32 w-full" />
        ) : data.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No matches.</p>
        ) : renderItems ? (
          renderItems(data.data, search)
        ) : (
          <AttentionEntryList entries={data.data.map(toEntry)} />
        )}
        {data && data.total > data.pageSize && (
          <CustomPagination {...data} onPageChange={setPage} />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AttentionDialog;
