// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import AuthGuard from "@/components/AuthGuard";
import Alert from "@/components/common/Alert";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2 } from "lucide-react";
import { useState } from "react";

interface Props {
  name: string;
  description: string;
  onRemove: () => Promise<void>;
}

const RemoveVexSourceButton = ({ name, description, onRemove }: Props) => {
  const [isRemoving, setIsRemoving] = useState(false);

  const remove = async () => {
    setIsRemoving(true);
    try {
      await onRemove();
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <AuthGuard require="member">
      <Alert
        title={`Remove ${name}?`}
        description={description}
        confirmLabel="Remove"
        onConfirm={remove}
      >
        <Button
          variant="ghost"
          size="sm"
          data-testid="vex-source-remove-button"
          aria-label={`Remove ${name}`}
          disabled={isRemoving}
        >
          {isRemoving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4 text-destructive" />
          )}
        </Button>
      </Alert>
    </AuthGuard>
  );
};

export default RemoveVexSourceButton;
