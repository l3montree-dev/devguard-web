// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Button } from "../ui/button";

interface Props {
  openCount: number;
  onFalsePositive: () => void;
  onAcceptRisk: () => void;
  onClear: () => void;
}

const BulkActionBar = ({
  openCount,
  onFalsePositive,
  onAcceptRisk,
  onClear,
}: Props) => (
  <div className="flex flex-row items-center justify-end gap-2">
    {openCount > 0 && (
      <>
        <Button variant="secondary" onClick={onFalsePositive}>
          False Positive ({openCount})
        </Button>
        <Button variant="secondary" onClick={onAcceptRisk}>
          Accept Risk ({openCount})
        </Button>
      </>
    )}
    <Button variant="ghost" onClick={onClear}>
      Clear
    </Button>
  </div>
);

export default BulkActionBar;
