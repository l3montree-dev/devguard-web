// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import AddTeamDialog from "@/components/AddTeamDialog";
import AssetMemberDialog from "@/components/AssetMemberDialog";
import MembersTable from "@/components/MembersTable";
import { Button } from "@/components/ui/button";
import { useUpdateAsset } from "@/context/AssetContext";
import { useActiveAsset } from "@/hooks/useActiveAsset";
import { useAssetScope } from "@/hooks/useAssetScope";
import { toast } from "@/lib/toast";
import {
  changeAssetInvitationRole,
  changeAssetMemberRole,
  removeAssetInvitation,
  removeAssetMember,
} from "@/services/assetService";
import type { UserRole } from "@/types/view/vuln";
import { useMemberCandidates } from "@/hooks/useMemberCandidates";
import { useTeamRows } from "@/hooks/useTeams";
import { useState } from "react";

const MembersSettings = () => {
  const asset = useActiveAsset()!;
  const scope = useAssetScope();
  const updateAsset = useUpdateAsset();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [teamDialogOpen, setTeamDialogOpen] = useState(false);
  const teamScope = { level: "asset" as const, ...scope };
  const teams = useTeamRows(teamScope);
  const { resolve } = useMemberCandidates();
  const isInvitation = (id: string) =>
    asset.members.some((m) => m.id === id && m.pending);

  const handleRemoveMember = async (id: string) => {
    if (teams.isTeam(id)) {
      try {
        await teams.remove(id);
        toast.success("Team removed");
      } catch {
        toast.error("Failed to remove team");
      }
      return;
    }
    try {
      if (isInvitation(id)) {
        await removeAssetInvitation(scope, id);
      } else {
        await removeAssetMember(scope, id);
      }
      updateAsset({
        ...asset,
        members: asset.members.filter((member) => member.id !== id),
      });
      toast.success("Member deleted");
    } catch {
      toast.error("Failed to remove member");
    }
  };

  const handleChangeMemberRole = async (
    id: string,
    role: UserRole.Admin | UserRole.Member,
  ) => {
    if (teams.isTeam(id)) {
      try {
        await teams.changeRole(id, role);
        toast.success("Role successfully changed");
      } catch {
        toast.error("Failed to update team role");
      }
      return;
    }
    try {
      if (isInvitation(id)) {
        await changeAssetInvitationRole(scope, id, role);
      } else {
        await changeAssetMemberRole(scope, id, role);
      }
      updateAsset({
        ...asset,
        members: asset.members.map((member) =>
          member.id === id ? { ...member, role } : member,
        ),
      });
      toast.success("Role successfully changed");
    } catch {
      toast.error("Failed to update member role");
    }
  };

  return (
    <>
      <MembersTable
        members={[...teams.rows, ...asset.members.map(resolve)]}
        onRemoveMember={handleRemoveMember}
        onChangeMemberRole={handleChangeMemberRole}
      />
      <AssetMemberDialog isOpen={dialogOpen} onOpenChange={setDialogOpen} />
      <AddTeamDialog
        scope={teamScope}
        isOpen={teamDialogOpen}
        onOpenChange={setTeamDialogOpen}
      />
      <div className="flex flex-row justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => setTeamDialogOpen(true)}
        >
          Add Team
        </Button>
        <Button type="button" onClick={() => setDialogOpen(true)}>
          Add Member
        </Button>
      </div>
    </>
  );
};

export default MembersSettings;
