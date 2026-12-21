// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import Purl from "@/components/common/Purl";
import { classNames } from "@/utils/common";
import { ChevronDownIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { useState, type ReactNode } from "react";

interface Props {
  packageName: string;
  // replaces the purl, for groups which are no packages
  name?: ReactNode;
  index: number;
  colSpan?: number;
  checkbox?: ReactNode;
  badges?: ReactNode;
  cells?: ReactNode;
  children: ReactNode;
}

const PackageRow = ({
  packageName,
  name,
  index,
  colSpan,
  checkbox,
  badges,
  cells,
  children,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const Chevron = isOpen ? ChevronDownIcon : ChevronRightIcon;

  return (
    <>
      <tr
        data-testid="package-row"
        className={classNames(
          "cursor-pointer border-b last:border-0 hover:bg-muted/50",
          index % 2 !== 0 && "bg-card/50",
        )}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <td className="px-4 py-3" colSpan={colSpan}>
          <div className="flex min-w-0 items-center gap-2">
            <Chevron className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            {checkbox}
            {name ??
              (packageName ? (
                <Purl purl={packageName} />
              ) : (
                <span className="font-medium">Any package</span>
              ))}
            {badges}
          </div>
        </td>
        {cells}
      </tr>
      {isOpen && children}
    </>
  );
};

export default PackageRow;
