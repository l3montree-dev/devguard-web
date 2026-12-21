// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { classNames } from "@/utils/common";
import { ChevronRight, Scissors } from "lucide-react";

interface Props {
  cut?: boolean;
  dimmed?: boolean;
  title?: string;
}

const PathConnector = ({ cut, dimmed, title }: Props) => {
  if (cut) {
    return (
      <span
        title={title}
        className="inline-flex items-center gap-0.5 text-destructive"
      >
        <span className="h-px w-2 border-t border-dashed border-destructive/60" />
        <Scissors className="h-3.5 w-3.5" />
        <span className="h-px w-2 border-t border-dashed border-destructive/60" />
      </span>
    );
  }
  return (
    <ChevronRight
      className={classNames(
        "h-3 w-3 shrink-0",
        dimmed ? "text-muted-foreground/40" : "text-muted-foreground",
      )}
    />
  );
};

export default PathConnector;
