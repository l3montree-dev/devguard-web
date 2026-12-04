// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import type { FunctionComponent, ReactNode } from "react";

interface Entry {
  key: string;
  title: ReactNode;
  subtitle: ReactNode;
  href?: string;
}

interface Props {
  title: string;
  description: string;
  emptyText: string;
  entries: Entry[];
}

const AttentionList: FunctionComponent<Props> = ({
  title,
  description,
  emptyText,
  entries,
}) => (
  <Card className="flex flex-col">
    <CardHeader>
      <div className="flex items-start justify-between gap-2">
        <CardTitle className="text-base">{title}</CardTitle>
        <span className="text-2xl font-semibold">{entries.length}</span>
      </div>
      <CardDescription>{description}</CardDescription>
    </CardHeader>
    <CardContent>
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="max-h-72 divide-y overflow-y-auto rounded-lg border">
          {entries.map((entry) => {
            const content = (
              <>
                <div className="truncate text-sm font-medium">
                  {entry.title}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {entry.subtitle}
                </div>
              </>
            );
            return (
              <li key={entry.key}>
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
      )}
    </CardContent>
  </Card>
);

export default AttentionList;
