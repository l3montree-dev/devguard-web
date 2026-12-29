// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { ChevronDownIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import { classNames } from "@/utils/common";
import { isInteractiveTarget } from "@/utils/mouseEvents";

export const rowIndent = (depth: number) => ({
  paddingLeft: `${1 + depth * 1.5}rem`,
});

interface Props {
  name: ReactNode;
  href?: string;
  depth?: number;
  colSpan?: number;
  icon?: ReactNode;
  background?: string;
  checkbox?: ReactNode;
  badges?: ReactNode;
  cells?: ReactNode;
  defaultExpanded?: boolean;
  children?: ReactNode;
}

const VulnRow = ({
  name,
  href,
  depth = 1,
  colSpan,
  icon,
  background = "bg-muted/30 hover:bg-muted/50",
  checkbox,
  badges,
  cells,
  defaultExpanded = false,
  children,
}: Props) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const router = useRouter();
  const nameId = useId();
  const isExpandable = children !== undefined;
  const toggle = () => setIsExpanded((prev) => !prev);
  const Chevron = isExpanded ? ChevronDownIcon : ChevronRightIcon;

  return (
    <>
      <tr
        data-testid="vuln-row"
        className={classNames(
          "cursor-pointer border-b border-border last:border-0",
          background,
        )}
        onClick={(e) => {
          if (isInteractiveTarget(e)) return;
          if (isExpandable) toggle();
          else if (href) router.push(href);
        }}
      >
        <td className="py-3 pr-4" style={rowIndent(depth)} colSpan={colSpan}>
          <div className="flex min-w-0 flex-row items-center gap-3">
            {isExpandable ? (
              <button
                className="rounded p-0.5 hover:bg-muted"
                onClick={toggle}
                aria-labelledby={nameId}
                aria-expanded={isExpanded}
              >
                <Chevron className="h-4 w-4 text-muted-foreground" />
              </button>
            ) : (
              <div className="size-5 shrink-0" />
            )}
            {checkbox}
            {icon}
            {href ? (
              <Link
                id={nameId}
                href={href}
                className="min-w-0 truncate font-medium !text-foreground hover:underline"
              >
                {name}
              </Link>
            ) : (
              <span id={nameId} className="font-medium text-foreground">
                {name}
              </span>
            )}
            {badges}
          </div>
        </td>
        {cells}
      </tr>
      {isExpanded && children}
    </>
  );
};

export default VulnRow;
