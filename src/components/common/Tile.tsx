// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { classNames } from "@/utils/common";
import { Loader2, Plus, Upload } from "lucide-react";
import type { FunctionComponent, ReactNode } from "react";
import { useState } from "react";
import type { Accept } from "react-dropzone";
import { useDropzone } from "react-dropzone";

// Every tile fills the same slots, so the tiles of a row line up: a header,
// a description of two lines and a footer pinned to the bottom.
export const Tile: FunctionComponent<{
  icon: ReactNode;
  title: string;
  subtitle: string;
  description: ReactNode;
  footer: ReactNode;
  selected?: boolean;
  onSelect?: () => void;
  action?: ReactNode;
  "data-testid"?: string;
}> = ({
  icon,
  title,
  subtitle,
  description,
  footer,
  selected,
  onSelect,
  action,
  "data-testid": testId,
}) => (
  <div
    role={onSelect ? "button" : undefined}
    tabIndex={onSelect ? 0 : undefined}
    data-testid={testId}
    onClick={onSelect}
    onKeyDown={(e) => {
      if (onSelect && (e.key === "Enter" || e.key === " ")) onSelect();
    }}
    className={classNames(
      "flex h-full flex-col gap-3 rounded-lg border bg-card p-4 text-left hyphens-none transition-all",
      onSelect &&
        "cursor-pointer hover:-translate-y-0.5 hover:border-primary/60 hover:bg-muted/40 focus-visible:border-primary/60 focus-visible:outline-none",
      selected && "border-primary",
    )}
  >
    <div className="flex flex-row items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border bg-background text-foreground">
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span title={title} className="truncate font-semibold leading-5">
          {title}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {subtitle}
        </span>
      </div>
      {action && (
        <div
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          className="shrink-0"
        >
          {action}
        </div>
      )}
    </div>
    <div className="line-clamp-2 min-h-8 text-xs leading-4 text-muted-foreground">
      {description}
    </div>
    <div className="mt-auto flex flex-col gap-2 border-t pt-3 text-xs text-muted-foreground">
      {footer}
    </div>
  </div>
);

export const AddTile: FunctionComponent<{
  label: string;
  onClick: () => void;
  "data-testid"?: string;
}> = ({ label, onClick, "data-testid": testId }) => (
  <button
    type="button"
    data-testid={testId}
    onClick={onClick}
    className="flex h-full min-h-36 flex-row items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-sm text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
  >
    <Plus className="h-4 w-4" />
    {label}
  </button>
);

export const UploadTile: FunctionComponent<{
  label: string;
  accept: Accept;
  onFile: (file: File) => Promise<void>;
  "data-testid"?: string;
}> = ({ label, accept, onFile, "data-testid": testId }) => {
  const [uploading, setUploading] = useState(false);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept,
    maxFiles: 1,
    disabled: uploading,
    onDrop: async (acceptedFiles) => {
      if (acceptedFiles.length === 0) return;
      setUploading(true);
      try {
        await onFile(acceptedFiles[0]);
      } finally {
        setUploading(false);
      }
    },
  });

  return (
    <div
      {...getRootProps()}
      data-testid={testId}
      className={classNames(
        "flex h-full min-h-36 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground",
        isDragActive && "border-primary bg-muted/50 text-foreground",
        uploading && "cursor-wait opacity-60",
      )}
    >
      <input {...getInputProps()} data-testid={testId && `${testId}-input`} />
      <span className="flex flex-row items-center gap-2">
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Upload className="h-4 w-4" />
        )}
        {label}
      </span>
      <span className="text-xs">Drop a file here or click to select one</span>
    </div>
  );
};

export const TileGrid: FunctionComponent<{ children: ReactNode }> = ({
  children,
}) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {children}
  </div>
);
