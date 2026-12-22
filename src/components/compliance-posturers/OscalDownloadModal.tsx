// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import { buttonVariants } from "../ui/button";
import Link from "next/link";
import { classNames } from "../../utils/common";

interface OscalDownloadModalProps {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  oscalBaseUrl: string;
  frameworks: string[];
}

export default function OscalDownloadModal({
  open,
  setOpen,
  oscalBaseUrl,
  frameworks,
}: OscalDownloadModalProps) {
  // an SSP can import exactly one catalog, so the export is always per framework
  const [selected, setSelected] = useState<string>();
  const [search, setSearch] = useState("");

  const filtered = frameworks.filter((f) =>
    f.toLowerCase().includes(search.toLowerCase()),
  );

  const framework = selected ?? frameworks[0];
  const downloadUrl = framework
    ? `${oscalBaseUrl}?framework=${encodeURIComponent(framework)}`
    : oscalBaseUrl;

  return (
    <Dialog open={open}>
      <DialogContent setOpen={setOpen}>
        <DialogHeader>
          <DialogTitle>Download OSCAL</DialogTitle>
          <DialogDescription>
            Download the compliance posture of a framework in OSCAL JSON format.
          </DialogDescription>
        </DialogHeader>
        <hr />
        {frameworks.length > 0 && (
          <>
            <h4 className="font-semibold">Framework</h4>
            <p className="text-sm text-muted-foreground">
              Select the framework to include in the OSCAL export.
            </p>
            <Select value={framework} onValueChange={setSelected}>
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="Select framework" />
              </SelectTrigger>
              <SelectContent>
                <div className="p-2">
                  <Input
                    placeholder="Search frameworks..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                </div>
                {filtered.map((framework) => (
                  <SelectItem key={framework} value={framework}>
                    {framework}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <hr />
          </>
        )}
        <DialogFooter>
          <Link
            className={classNames(
              buttonVariants({ variant: "default" }),
              "text-primary-foreground!",
            )}
            href={downloadUrl}
            target="_blank"
          >
            Download in JSON-Format
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
