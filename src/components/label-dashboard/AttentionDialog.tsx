// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import CustomPagination from "@/components/common/CustomPagination";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useState, type FunctionComponent } from "react";
import AttentionEntryList, { type AttentionEntry } from "./AttentionEntryList";

const PAGE_SIZE = 10;

interface Props {
  title: string;
  description: string;
  entries: AttentionEntry[];
}

const AttentionDialog: FunctionComponent<Props> = ({
  title,
  description,
  entries,
}) => {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const matches = query
    ? entries.filter((entry) =>
        `${entry.title} ${entry.subtitle}`.toLowerCase().includes(query),
      )
    : entries;
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageEntries = matches.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground"
        >
          See all {entries.length}
        </Button>
      </DialogTrigger>
      <DialogContent setOpen={setOpen} className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Input
          placeholder="Search"
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
        />
        {matches.length === 0 ? (
          <p className="text-sm text-muted-foreground">No matches.</p>
        ) : (
          <AttentionEntryList entries={pageEntries} />
        )}
        {matches.length > PAGE_SIZE && (
          <CustomPagination
            data={pageEntries}
            page={currentPage}
            pageSize={PAGE_SIZE}
            total={matches.length}
            onPageChange={setPage}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AttentionDialog;
