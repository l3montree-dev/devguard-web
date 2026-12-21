// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Button } from "../ui/button";

interface Props {
  selectionLabel: string;
  onFalsePositive: () => void;
  onAcceptRisk: () => void;
  onClear: () => void;
}

const BulkActionBar = ({
  selectionLabel,
  onFalsePositive,
  onAcceptRisk,
  onClear,
}: Props) => (
  <div className="flex flex-row items-center justify-end gap-2">
    <span className="mr-auto text-sm text-muted-foreground">
      {selectionLabel} selected
    </span>
    <Button variant="secondary" onClick={onFalsePositive}>
      False Positive
    </Button>
    <Button variant="secondary" onClick={onAcceptRisk}>
      Accept Risk
    </Button>
    <Button variant="ghost" onClick={onClear}>
      Clear
    </Button>
  </div>
);

export default BulkActionBar;
