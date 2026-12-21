// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import OverviewListItem from "@/components/common/OverviewListItem";
import type { FunctionComponent, ReactNode } from "react";

export interface AttentionEntry {
  key: string;
  icon: ReactNode;
  title: ReactNode;
  badge?: ReactNode;
  subtitle: string;
  href?: string;
}

interface Props {
  entries: AttentionEntry[];
}

const AttentionEntryList: FunctionComponent<Props> = ({ entries }) => (
  <div className="flex flex-col">
    {entries.map(({ key, ...entry }) => (
      <OverviewListItem key={key} {...entry} />
    ))}
  </div>
);

export default AttentionEntryList;
