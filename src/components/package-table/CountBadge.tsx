// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";

export type Plural = [one: string, many: string];

interface Props {
  label: Plural;
  count: number;
}

const CountBadge = ({ label: [one, many], count }: Props) => (
  <Badge variant="outline" className="shrink-0">
    {count} {count === 1 ? one : many}
  </Badge>
);

export default CountBadge;
