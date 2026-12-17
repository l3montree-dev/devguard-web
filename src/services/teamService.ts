// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { browserClient, unwrap } from "@/services/apiClient";
import type { components } from "@/types/api/generated";
import type { ConfigScope } from "@/services/configFileService";

export type TeamRequest = components["schemas"]["dtos.TeamRequest"];
export type TeamMemberRequest = components["schemas"]["dtos.TeamMemberRequest"];
export type MemberRef = components["schemas"]["dtos.MemberRef"];
export type TeamWithRole = components["schemas"]["dtos.TeamWithRole"];
export type TeamRoleRequest = components["schemas"]["dtos.TeamRoleRequest"];
export type Team =
  components["schemas"]["github_com_l3montree-dev_devguard_database_models.Team"];

export type TeamScope = Exclude<ConfigScope, { level: "organization" }>;

export const teamsURL = (scope: ConfigScope) => {
  switch (scope.level) {
    case "organization":
      return `/organizations/${scope.organization}/teams/`;
    case "project":
      return `/organizations/${scope.organization}/projects/${scope.projectSlug}/teams/`;
    case "asset":
      return `/organizations/${scope.organization}/projects/${scope.projectSlug}/assets/${scope.assetSlug}/teams/`;
  }
};

export const teamMembersURL = (organization: string, teamID: string) =>
  `/organizations/${organization}/teams/${teamID}/members/`;

export const createTeam = async (organization: string, body: TeamRequest) => {
  return unwrap(
    await browserClient.POST("/organizations/{organization}/teams/", {
      params: { path: { organization } },
      body,
    }),
  );
};

export const updateTeam = async (
  organization: string,
  teamID: string,
  body: TeamRequest,
) => {
  return unwrap(
    await browserClient.PUT("/organizations/{organization}/teams/{teamID}/", {
      params: { path: { organization, teamID } },
      body,
    }),
  );
};

export const deleteTeam = async (organization: string, teamID: string) => {
  return unwrap(
    await browserClient.DELETE(
      "/organizations/{organization}/teams/{teamID}/",
      {
        params: { path: { organization, teamID } },
      },
    ),
  );
};

export const addTeamMembers = async (
  organization: string,
  teamID: string,
  body: TeamMemberRequest,
) => {
  return unwrap(
    await browserClient.POST(
      "/organizations/{organization}/teams/{teamID}/members/",
      {
        params: { path: { organization, teamID } },
        body,
      },
    ),
  );
};

export const removeTeamMember = async (
  organization: string,
  teamID: string,
  userID: string,
) => {
  return unwrap(
    await browserClient.DELETE(
      "/organizations/{organization}/teams/{teamID}/members/{userID}/",
      {
        params: { path: { organization, teamID, userID } },
      },
    ),
  );
};

export const removeTeamInvitation = async (
  organization: string,
  teamID: string,
  invitationID: string,
) => {
  return unwrap(
    await browserClient.DELETE(
      "/organizations/{organization}/teams/{teamID}/members/invitations/{invitationID}/",
      {
        params: { path: { organization, teamID, invitationID } },
      },
    ),
  );
};

export const setTeamRole = async (
  scope: TeamScope,
  teamID: string,
  body: TeamRoleRequest,
) => {
  switch (scope.level) {
    case "project":
      return unwrap(
        await browserClient.PUT(
          "/organizations/{organization}/projects/{projectSlug}/teams/{teamID}/",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
                teamID,
              },
            },
            body,
          },
        ),
      );
    case "asset":
      return unwrap(
        await browserClient.PUT(
          "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/teams/{teamID}/",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
                assetSlug: scope.assetSlug,
                teamID,
              },
            },
            body,
          },
        ),
      );
  }
};

export const removeTeam = async (scope: TeamScope, teamID: string) => {
  switch (scope.level) {
    case "project":
      return unwrap(
        await browserClient.DELETE(
          "/organizations/{organization}/projects/{projectSlug}/teams/{teamID}/",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
                teamID,
              },
            },
          },
        ),
      );
    case "asset":
      return unwrap(
        await browserClient.DELETE(
          "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/teams/{teamID}/",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
                assetSlug: scope.assetSlug,
                teamID,
              },
            },
          },
        ),
      );
  }
};
