// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import Alert from "@/components/common/Alert";
import type { ReactNode } from "react";

interface Props {
  recommended: boolean;
  onConfirm: () => void;
  children: ReactNode;
}

const DeleteVexRuleAlert = ({ recommended, onConfirm, children }: Props) => (
  <Alert
    onConfirm={onConfirm}
    title="Delete VEX rule"
    description={
      recommended
        ? "Vulnerabilities this rule handles will reopen. It is copied again while its dataset lists it and it reaches the confidence threshold."
        : "Vulnerabilities this rule handles will reopen. This cannot be undone."
    }
  >
    {children}
  </Alert>
);

export default DeleteVexRuleAlert;
