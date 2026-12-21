// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";

const AppliedBadge = ({ count }: { count: number }) =>
  count > 0 ? (
    <Badge variant="success">{count.toLocaleString()} applied here</Badge>
  ) : null;

export default AppliedBadge;
