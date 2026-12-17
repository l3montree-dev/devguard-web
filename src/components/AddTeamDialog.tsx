// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { MultiselectCombobox } from "@/components/common/MultiselectCombobox";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useScopedTeams, useTeams } from "@/hooks/useTeams";
import { toast } from "@/lib/toast";
import type { TeamScope } from "@/services/teamService";
import { setTeamRole } from "@/services/teamService";
import { useState, type FunctionComponent } from "react";

interface Props {
  scope: TeamScope;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

type Option = { value: string; label: string };

const AddTeamDialog: FunctionComponent<Props> = ({
  scope,
  isOpen,
  onOpenChange,
}) => {
  const [selected, setSelected] = useState<Option[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { data: teams = [], isLoading } = useTeams(
    isOpen ? scope.organization : null,
  );
  const { data: assignedTeams = [], mutate } = useScopedTeams(scope);

  const assignedIds = new Set(assignedTeams.map((t) => t.id));
  const availableTeams = teams.filter((t) => !assignedIds.has(t.id));

  const handleOpenChange = (next: boolean) => {
    if (next) setSelected([]);
    onOpenChange(next);
  };

  const handleAdd = async () => {
    setIsSubmitting(true);
    const results = await Promise.allSettled(
      selected.map((team) =>
        setTeamRole(scope, team.value, { role: "member" }),
      ),
    );
    setIsSubmitting(false);
    mutate();

    const failed = selected.filter((_, i) => results[i].status === "rejected");
    const addedCount = selected.length - failed.length;

    if (failed.length === 0) {
      toast.success(
        addedCount === 1 ? "Team added" : `${addedCount} teams added`,
      );
      onOpenChange(false);
      return;
    }

    setSelected(failed);
    toast.error(
      addedCount === 0
        ? `Failed to add ${failed.map((t) => t.label).join(", ")}`
        : `Added ${addedCount} of ${selected.length} teams. Failed to add ${failed.map((t) => t.label).join(", ")}`,
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add team</DialogTitle>
          <DialogDescription>
            All members of the selected teams get access as members. You can
            change the role afterwards. Teams are managed in the organization
            settings.
          </DialogDescription>
        </DialogHeader>
        <MultiselectCombobox
          placeholder="Search teams..."
          items={availableTeams.map((t) => ({ label: t.name, value: t.id }))}
          loading={isLoading}
          onSelect={(item) =>
            setSelected((prev) =>
              prev.some((el) => el.value === item.value)
                ? prev.filter((el) => el.value !== item.value)
                : prev.concat(item),
            )
          }
          onRemove={(item) =>
            setSelected((prev) => prev.filter((el) => el.value !== item.value))
          }
          values={selected}
          emptyMessage="No teams available"
        />
        <DialogFooter className="mt-2">
          <Button
            onClick={handleAdd}
            disabled={selected.length === 0 || isSubmitting}
          >
            Add
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddTeamDialog;
