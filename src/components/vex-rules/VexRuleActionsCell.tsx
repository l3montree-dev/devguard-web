// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { useState } from "react";
import type { FunctionComponent } from "react";
import { Eye, Loader2, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/lib/toast";
import { deleteVexRule } from "@/services/vexRuleService";
import type { AssetScope } from "@/services/vexRuleService";
import DeleteVexRuleAlert from "./DeleteVexRuleAlert";

interface VexRuleActionsCellProps {
  scope: AssetScope;
  ruleId: string;
  recommended: boolean;
  onEdit: () => void;
  onChanged: () => void;
}

const VexRuleActionsCell: FunctionComponent<VexRuleActionsCellProps> = ({
  scope,
  ruleId,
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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="xs"
          disabled={isBusy}
          aria-label="Rule actions"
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
          {recommended ? (
            <Eye className="h-4 w-4 mr-2" />
          ) : (
            <Pencil className="h-4 w-4 mr-2" />
          )}
          {recommended ? "View" : "Edit"}
        </DropdownMenuItem>
        <DeleteVexRuleAlert recommended={recommended} onConfirm={handleDelete}>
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
        </DeleteVexRuleAlert>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default VexRuleActionsCell;
