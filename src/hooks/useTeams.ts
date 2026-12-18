// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import useSWR from "swr";

import { fetcher } from "@/data-fetcher/fetcher";
import {
  removeTeam,
  setTeamRole,
  teamMembersURL,
  teamsURL,
} from "@/services/teamService";
import type {
  MemberRef,
  Team,
  TeamScope,
  TeamWithRole,
} from "@/services/teamService";
import type { UserRole } from "@/types/view/vuln";

export const useTeams = (organization: string | null) =>
  useSWR<Team[]>(
    organization && teamsURL({ level: "organization", organization }),
    fetcher,
  );

export const useScopedTeams = (scope: TeamScope | null) =>
  useSWR<TeamWithRole[]>(scope && teamsURL(scope), fetcher);

export const useTeamMembers = (
  organization: string | null,
  teamID: string | null,
) =>
  useSWR<MemberRef[]>(
    organization && teamID ? teamMembersURL(organization, teamID) : null,
    fetcher,
  );

export const useTeamRows = (scope: TeamScope) => {
  const { data: teams = [], mutate } = useScopedTeams(scope);
  const teamIds = new Set(teams.map((t) => t.id));

  return {
    rows: teams.map((t) => ({
      id: t.id,
      name: t.name,
      role: t.role,
      isTeam: true,
      inheritedRole: t.inheritedRole,
    })),
    isTeam: (id: string) => teamIds.has(id),
    changeRole: async (id: string, role: UserRole.Admin | UserRole.Member) => {
      await setTeamRole(scope, id, { role });
      await mutate();
    },
    remove: async (id: string) => {
      await removeTeam(scope, id);
      await mutate();
    },
  };
};
