// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { useState } from "react";
import type { FunctionComponent } from "react";
import {
  CirclePause,
  CirclePlay,
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import Alert from "@/components/common/Alert";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/lib/toast";
import { deleteVexRule, updateVexRule } from "@/services/vexRuleService";
import type { AssetScope } from "@/services/vexRuleService";

interface VexRuleActionsCellProps {
  scope: AssetScope;
  ruleId: string;
  enabled: boolean;
  recommended: boolean;
  onEdit: () => void;
  onChanged: () => void;
}

const VexRuleActionsCell: FunctionComponent<VexRuleActionsCellProps> = ({
  scope,
  ruleId,
  enabled,
  recommended,
  onEdit,
  onChanged,
}) => {
  const [isBusy, setIsBusy] = useState(false);

  const handleDelete = async () => {
    setIsBusy(true);

    try {
      await deleteVexRule(scope, ruleId);
      toast.success("VEX rule deleted");
      onChanged();
    } catch (error) {
      toast.error("Failed to delete VEX rule");
    } finally {
      setIsBusy(false);
    }
  };

  const handleToggle = async () => {
    setIsBusy(true);

    try {
      await updateVexRule(scope, ruleId, { enabled: !enabled });
      toast.success(enabled ? "VEX rule disabled" : "VEX rule enabled");
      onChanged();
    } catch (error) {
      toast.error(
        enabled ? "Failed to disable VEX rule" : "Failed to enable VEX rule",
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          disabled={isBusy}
          data-testid="vex-rule-actions-button"
        >
          {isBusy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MoreHorizontal className="h-4 w-4" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>
          <Pencil className="h-4 w-4 mr-2" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={handleToggle}
          disabled={isBusy}
          data-testid="vex-rule-toggle-enabled"
        >
          {enabled ? (
            <CirclePause className="h-4 w-4 mr-2" />
          ) : (
            <CirclePlay className="h-4 w-4 mr-2" />
          )}
          {enabled ? "Disable" : "Enable"}
        </DropdownMenuItem>
        {/* The backend only disables a deleted dataset rule, so the next sync
            does not copy it again - Disable already covers that. */}
        {!recommended && (
          <Alert
            onConfirm={handleDelete}
            title="Delete VEX rule"
            description="Vulnerabilities this rule handles will reopen. This cannot be undone."
          >
            {/* Keeping the menu open on select lets the confirmation take over —
                a closing menu would unmount its own trigger. */}
            <DropdownMenuItem
              onSelect={(e) => e.preventDefault()}
              disabled={isBusy}
              className="text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </Alert>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default VexRuleActionsCell;
