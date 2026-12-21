// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { classNames, isPathWildcard } from "@/utils/common";
import { Fragment, memo } from "react";
import PathChip from "./PathChip";
import PathConnector from "./PathConnector";
import PathEllipsisChip from "./PathEllipsisChip";

const MAX_COLLAPSED_LENGTH = 3;

interface Props {
  path: string[];
  collapsed?: boolean;
}

const DependencyPath = ({ path, collapsed }: Props) => {
  const hidesElements = collapsed && path.length > MAX_COLLAPSED_LENGTH;
  const elements = hidesElements
    ? [path[0], null, path[path.length - 1]]
    : path;

  return (
    <span
      className={classNames(
        "flex min-w-0 items-center gap-1 text-xs",
        !collapsed && "flex-wrap",
      )}
    >
      {elements.map((element, i) => (
        <Fragment key={i}>
          {i > 0 && <PathConnector />}
          {element === null ? (
            <PathEllipsisChip path={path} />
          ) : isPathWildcard(element) ? (
            <span className="shrink-0 text-muted-foreground">any</span>
          ) : (
            <PathChip label={element} vulnerable={i === elements.length - 1} />
          )}
        </Fragment>
      ))}
    </span>
  );
};

export default memo(DependencyPath);
