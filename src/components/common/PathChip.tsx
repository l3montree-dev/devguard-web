// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { classNames, purlLabel } from "@/utils/common";
import MiddleTruncate from "./MiddleTruncate";
import PurlTooltip from "./PurlTooltip";

interface Props {
  label: string;
  vulnerable?: boolean;
  dismissed?: boolean;
}

const PathChip = ({ label, vulnerable, dismissed }: Props) => (
  <PurlTooltip purl={label}>
    <span
      className={classNames(
        "inline-flex min-w-0 items-center rounded px-1.5 py-0.5 font-mono text-xs",
        dismissed
          ? "bg-muted/50 text-muted-foreground/70 line-through"
          : vulnerable
            ? "bg-destructive-muted text-destructive"
            : "bg-muted text-foreground",
      )}
    >
      <MiddleTruncate text={purlLabel(label)} />
    </span>
  </PurlTooltip>
);

export default PathChip;
