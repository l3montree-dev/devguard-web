// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import AddTeamDialog from "@/components/AddTeamDialog";
import MembersTable from "@/components/MembersTable";
import ProjectMemberDialog from "@/components/ProjectMemberDialog";
import { Button } from "@/components/ui/button";
import { useUpdateProject } from "@/context/ProjectContext";
import { useActiveProject } from "@/hooks/useActiveProject";
import { useProjectScope } from "@/hooks/useProjectScope";
import { toast } from "@/lib/toast";
import {
  changeProjectInvitationRole,
  changeProjectMemberRole,
  removeProjectInvitation,
  removeProjectMember,
} from "@/services/projectService";
import type { UserRole } from "@/types/view/vuln";
import { useMemberCandidates } from "@/hooks/useMemberCandidates";
import { useTeamRows } from "@/hooks/useTeams";
import { useState } from "react";

const ProjectMembersSettings = () => {
  const project = useActiveProject()!;
  const scope = useProjectScope();
  const updateProject = useUpdateProject();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [teamDialogOpen, setTeamDialogOpen] = useState(false);
  const teamScope = { level: "project" as const, ...scope };
  const teams = useTeamRows(teamScope);
  const { resolve } = useMemberCandidates();
  const isInvitation = (id: string) =>
    project.members.some((m) => m.id === id && m.pending);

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
        await changeProjectInvitationRole(scope, id, role);
      } else {
        await changeProjectMemberRole(scope, id, role);
      }
      updateProject({
        ...project,
        members: project.members.map((m) => (m.id === id ? { ...m, role } : m)),
      });
      toast.success("Role successfully changed");
    } catch {
      toast.error("Failed to update member role");
    }
  };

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
        await removeProjectInvitation(scope, id);
      } else {
        await removeProjectMember(scope, id);
      }
      updateProject({
        ...project,
        members: project.members.filter((m) => m.id !== id),
      });
      toast.success("Member deleted");
    } catch {
      toast.error("Failed to remove member");
    }
  };

  return (
    <>
      <MembersTable
        members={[...teams.rows, ...project.members.map(resolve)]}
        onChangeMemberRole={handleChangeMemberRole}
        onRemoveMember={handleRemoveMember}
      />
      <ProjectMemberDialog isOpen={dialogOpen} onOpenChange={setDialogOpen} />
      <AddTeamDialog
        scope={teamScope}
        isOpen={teamDialogOpen}
        onOpenChange={setTeamDialogOpen}
      />
      <div className="flex flex-row justify-end gap-2">
        <Button variant="secondary" onClick={() => setTeamDialogOpen(true)}>
          Add Team
        </Button>
        <Button onClick={() => setDialogOpen(true)}>Add Member</Button>
      </div>
    </>
  );
};

export default ProjectMembersSettings;
