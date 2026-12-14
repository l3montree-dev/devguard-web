// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import Link from "next/link";
import type { FunctionComponent } from "react";

export interface AttentionEntry {
  key: string;
  title: string;
  subtitle: string;
  href?: string;
}

interface Props {
  entries: AttentionEntry[];
}

const AttentionEntryList: FunctionComponent<Props> = ({ entries }) => (
  <ul className="divide-y overflow-hidden rounded-lg border bg-background">
    {entries.map((entry) => {
      const content = (
        <>
          <div className="truncate text-sm font-medium">{entry.title}</div>
          <div className="truncate text-xs text-muted-foreground">
            {entry.subtitle}
          </div>
        </>
      );
      return (
        <li key={entry.key} className="even:bg-card/50">
          {entry.href ? (
            <Link
              href={entry.href}
              className="block px-3 py-2 transition-colors hover:bg-accent/50"
            >
              {content}
            </Link>
          ) : (
            <div className="px-3 py-2">{content}</div>
          )}
        </li>
      );
    })}
  </ul>
);

export default AttentionEntryList;
