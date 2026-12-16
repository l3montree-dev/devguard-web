// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import Alert from "@/components/common/Alert";
import { Switch } from "@/components/ui/switch";
import type { FunctionComponent } from "react";

interface Props {
  name: string;
  checked: boolean;
  disabled?: boolean;
  testId: string;
  onCheckedChange: (checked: boolean) => void;
}

const PublicSwitch: FunctionComponent<Props> = ({
  name,
  checked,
  disabled,
  testId,
  onCheckedChange,
}) =>
  checked ? (
    <Switch
      data-testid={testId}
      disabled={disabled}
      checked
      onCheckedChange={onCheckedChange}
    />
  ) : (
    <Alert
      title={`Make ${name} public?`}
      description={`Everyone, including people without an account, will be able to see ${name}. All labels and contact details visible in it, including the ones inherited from the organization and parent groups, become public as well.`}
      confirmLabel="Make public"
      onConfirm={() => onCheckedChange(true)}
    >
      <Switch data-testid={testId} disabled={disabled} checked={false} />
    </Alert>
  );

export default PublicSwitch;
