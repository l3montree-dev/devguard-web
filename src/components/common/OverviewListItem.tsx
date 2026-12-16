// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import Link from "next/link";
import type { FunctionComponent, ReactNode } from "react";

interface Props {
  href?: string;
  icon: ReactNode;
  title: ReactNode;
  badge?: ReactNode;
  subtitle: ReactNode;
}

const OverviewListItem: FunctionComponent<Props> = ({
  href,
  icon,
  title,
  badge,
  subtitle,
}) => {
  const content = (
    <div className="flex flex-row items-center gap-4 border-b py-4 group-last/row:border-b-0">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-foreground/20 bg-muted p-1">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="mb-1 flex flex-row items-center gap-2 text-sm font-semibold">
          <span className="truncate">{title}</span>
          {badge}
        </div>
        <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );

  return href ? (
    <Link
      href={href}
      className="group/row -mx-2 block rounded-lg px-2 !text-foreground no-underline transition-colors hover:bg-accent/70"
    >
      {content}
    </Link>
  ) : (
    <div className="group/row">{content}</div>
  );
};

export default OverviewListItem;
