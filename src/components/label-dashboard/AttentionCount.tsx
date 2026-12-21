// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";
import {
  useAttentionList,
  type AttentionScope,
} from "@/hooks/useAttentionList";
import type { FunctionComponent } from "react";

interface Props {
  scope: AttentionScope;
  path: string;
}

const AttentionCount: FunctionComponent<Props> = ({ scope, path }) => {
  const { data } = useAttentionList(scope, path);

  return (
    !!data?.total && (
      <Badge variant="secondary" className="ml-2 font-medium">
        {data.total}
      </Badge>
    )
  );
};

export default AttentionCount;
