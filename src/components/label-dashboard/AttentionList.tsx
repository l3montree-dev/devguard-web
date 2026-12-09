// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLabelList } from "@/hooks/useLabelStatistics";
import AttentionDialog, { type AttentionSource } from "./AttentionDialog";
import AttentionEntryList from "./AttentionEntryList";
import CardInfoTitle from "./CardInfoTitle";

const PREVIEW_SIZE = 6;

interface Props<T> extends AttentionSource<T> {
  title: string;
  description: string;
  emptyText: string;
}

const AttentionList = <T,>({
  title,
  description,
  emptyText,
  ...source
}: Props<T>) => {
  const { data, error } = useLabelList<T>(source.path, {
    organization: source.orgSlug,
    projectSlug: source.projectSlug,
    labels: source.labels,
    page: 1,
    pageSize: PREVIEW_SIZE,
  });

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
        <CardInfoTitle title={title} description={description} />
        <span className="text-2xl font-semibold leading-none">
          {data?.total}
        </span>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2">
        {error ? (
          <p className="text-sm text-muted-foreground">
            Failed to load. Please try again later.
          </p>
        ) : !data ? (
          <Skeleton className="h-32 w-full" />
        ) : data.total === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyText}</p>
        ) : (
          <>
            <AttentionEntryList entries={data.data.map(source.toEntry)} />
            {data.total > PREVIEW_SIZE && (
              <div className="mt-auto">
                <AttentionDialog
                  title={title}
                  description={description}
                  total={data.total}
                  {...source}
                />
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default AttentionList;
