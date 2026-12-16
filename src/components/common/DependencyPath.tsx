// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import Purl from "@/components/common/Purl";
import { classNames } from "@/utils/common";
import { ChevronRight, Scissors } from "lucide-react";
import { Fragment } from "react";
import type { FunctionComponent } from "react";

export const PathChip: FunctionComponent<{
  label: string;
  vulnerable?: boolean;
  // A rule cut the path above this node, so it is no longer reachable.
  dismissed?: boolean;
}> = ({ label, vulnerable, dismissed }) => {
  return (
    <span
      className={classNames(
        "inline-flex items-center rounded px-1.5 py-0.5 font-mono text-xs",
        dismissed
          ? "bg-muted/50 text-muted-foreground/70 line-through"
          : vulnerable
            ? "bg-destructive-muted text-destructive"
            : "bg-muted text-foreground",
      )}
    >
      <Purl
        purl={label}
        variant="compact"
        showIcon={false}
        showQualifiers={false}
      />
    </span>
  );
};

/** Stands for any number of path elements in a path pattern. */
export const PathWildcardChip: FunctionComponent = () => (
  <span className="text-xs text-muted-foreground">any</span>
);

// A chevron between two path nodes (dimmed once the path is cut), or a scissors
// "cut" mark where a rule severs the path.
export const PathConnector: FunctionComponent<{
  cut?: boolean;
  dimmed?: boolean;
  title?: string;
}> = ({ cut, dimmed, title }) => {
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

const isWildcard = (element: string) => element === "*" || element === "**";

/** A path pattern of a VEX rule, its last element is the vulnerable package. */
export const PathPattern: FunctionComponent<{ pattern: string[] }> = ({
  pattern,
}) => (
  <span className="flex flex-row flex-wrap items-center gap-1 text-xs">
    {pattern.map((element, i) => (
      <Fragment key={element + i}>
        {i > 0 && <PathConnector />}
        {isWildcard(element) ? (
          <PathWildcardChip />
        ) : (
          <PathChip label={element} vulnerable={i === pattern.length - 1} />
        )}
      </Fragment>
    ))}
  </span>
);
