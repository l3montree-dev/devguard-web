// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { classNames } from "@/utils/common";
import type { MouseEventHandler, ReactNode } from "react";

interface Props {
  testId?: string;
  // directly below a group instead of below a subgroup
  shallow?: boolean;
  onClick?: MouseEventHandler;
  children: ReactNode;
}

const LeafRow = ({ testId, shallow, onClick, children }: Props) => (
  <tr
    data-testid={testId}
    onClick={onClick}
    className={classNames(
      "border-b border-border last:border-0 hover:bg-muted/50",
      shallow ? "[&>td:first-child]:pl-10" : "[&>td:first-child]:pl-[72px]",
      onClick && "cursor-pointer",
    )}
  >
    {children}
  </tr>
);

export default LeafRow;
