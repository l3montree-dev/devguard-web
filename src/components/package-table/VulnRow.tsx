// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { ChevronDownIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { isInteractiveTarget } from "@/utils/mouseEvents";

interface Props {
  name: string;
  href?: string;
  colSpan?: number;
  checkbox?: ReactNode;
  badges?: ReactNode;
  cells?: ReactNode;
  children?: ReactNode;
}

const VulnRow = ({
  name,
  href,
  colSpan,
  checkbox,
  badges,
  cells,
  children,
}: Props) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const router = useRouter();
  const isExpandable = children !== undefined;
  const toggle = () => setIsExpanded((prev) => !prev);
  const Chevron = isExpanded ? ChevronDownIcon : ChevronRightIcon;

  return (
    <>
      <tr
        data-testid="vuln-row"
        className="cursor-pointer border-b border-border bg-muted/30 last:border-0 hover:bg-muted/50"
        onClick={(e) => {
          if (isInteractiveTarget(e)) return;
          if (isExpandable) toggle();
          else if (href) router.push(href);
        }}
      >
        <td className="py-3 pl-10 pr-4" colSpan={colSpan}>
          <div className="flex min-h-6 flex-row items-center gap-3">
            {isExpandable ? (
              <button
                className="rounded p-0.5 hover:bg-muted"
                onClick={toggle}
                aria-label={`${isExpanded ? "Collapse" : "Expand"} ${name}`}
                aria-expanded={isExpanded}
              >
                <Chevron className="h-4 w-4 text-muted-foreground" />
              </button>
            ) : (
              <div className="size-5 shrink-0" />
            )}
            {checkbox}
            {href ? (
              <Link
                href={href}
                className="font-medium !text-foreground hover:underline"
              >
                {name}
              </Link>
            ) : (
              <span className="font-medium text-foreground">{name}</span>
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
