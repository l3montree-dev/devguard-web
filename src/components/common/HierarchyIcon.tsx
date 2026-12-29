// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { classNames } from "@/utils/common";
import {
  CodeBracketSquareIcon,
  RectangleGroupIcon,
} from "@heroicons/react/24/outline";
import { RectangleGroupIcon as RectangleGroupIconSolid } from "@heroicons/react/24/solid";

const ICONS = {
  group: RectangleGroupIconSolid,
  subgroup: RectangleGroupIcon,
  asset: CodeBracketSquareIcon,
};

interface Props {
  type: keyof typeof ICONS;
  small?: boolean;
}

const HierarchyIcon = ({ type, small = false }: Props) => {
  const Icon = ICONS[type];
  return (
    <div
      className={classNames(
        "flex shrink-0 items-center justify-center border border-foreground/20 bg-muted",
        small ? "h-6 w-6 rounded-md" : "h-8 w-8 rounded-lg",
      )}
    >
      <Icon
        className={classNames(
          small ? "h-4 w-4" : "h-5 w-5",
          type === "group" ? "!text-foreground" : "text-muted-foreground",
        )}
      />
    </div>
  );
};

export default HierarchyIcon;
