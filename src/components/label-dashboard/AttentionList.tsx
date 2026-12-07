// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { FunctionComponent } from "react";
import AttentionDialog from "./AttentionDialog";
import AttentionEntryList, { type AttentionEntry } from "./AttentionEntryList";
import CardInfoTitle from "./CardInfoTitle";

const PREVIEW_SIZE = 6;

interface Props {
  title: string;
  description: string;
  emptyText: string;
  entries: AttentionEntry[];
}

const AttentionList: FunctionComponent<Props> = ({
  title,
  description,
  emptyText,
  entries,
}) => (
  <Card className="flex flex-col">
    <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
      <CardInfoTitle title={title} description={description} />
      <span className="text-2xl font-semibold leading-none">
        {entries.length}
      </span>
    </CardHeader>
    <CardContent className="flex flex-1 flex-col gap-2">
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <>
          <AttentionEntryList entries={entries.slice(0, PREVIEW_SIZE)} />
          {entries.length > PREVIEW_SIZE && (
            <div className="mt-auto">
              <AttentionDialog
                title={title}
                description={description}
                entries={entries}
              />
            </div>
          )}
        </>
      )}
    </CardContent>
  </Card>
);

export default AttentionList;
