// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useLabelList } from "@/hooks/useLabelStatistics";
import AttentionDialog, { type AttentionSource } from "./AttentionDialog";
import AttentionEntryList from "./AttentionEntryList";
import KpiCard from "./KpiCard";

const PREVIEW_SIZE = 6;

interface Props<T> extends AttentionSource<T> {
  title: string;
  description: string;
  emptyText: string;
  className?: string;
}

const AttentionList = <T,>({
  title,
  description,
  emptyText,
  className,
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
    <KpiCard
      className={className}
      title={title}
      description={description}
      action={
        data &&
        (data.total > PREVIEW_SIZE ||
          (source.renderItems && data.total > 0)) && (
          <AttentionDialog
            title={title}
            description={description}
            {...source}
          />
        )
      }
      isLoading={!data && !error}
      emptyText={
        error
          ? "Failed to load. Please try again later."
          : data?.total === 0
            ? emptyText
            : undefined
      }
    >
      {data && <AttentionEntryList entries={data.data.map(source.toEntry)} />}
    </KpiCard>
  );
};

export default AttentionList;
