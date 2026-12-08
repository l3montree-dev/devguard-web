// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

import Alert from "@/components/common/Alert";
import Section from "@/components/common/Section";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveOrg } from "@/hooks/useActiveOrg";
import { useTeams } from "@/hooks/useTeams";
import { toast } from "@/lib/toast";
import { deleteTeam } from "@/services/teamService";
import { classNames } from "@/utils/common";
import { EllipsisVerticalIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import type { FunctionComponent } from "react";
import TeamDialog from "@/components/TeamDialog";
import TeamMembersDialog from "@/components/TeamMembersDialog";
import TeamRulesDialog from "@/components/TeamRulesDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const TeamsTable: FunctionComponent = () => {
  const org = useActiveOrg();
  const searchParams = useSearchParams();
  const { data: teams = [], isLoading, mutate } = useTeams(org.slug);

  const handleDelete = async (id: string) => {
    try {
      await deleteTeam(org.slug, id);
    } catch {
      toast.error("Failed to delete team");
      return;
    }

    toast.success("Team deleted");
    mutate();
  };

  return (
    <Section
      title="Teams"
      description="Teams group members of your organization. Add a team to a project or repository to give all of its members access at once."
      forceVertical
      primaryHeadline
    >
      <div className="overflow-hidden rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead
              className={classNames("w-full text-left", "border-b bg-card")}
            >
              <tr>
                <th className="whitespace-nowrap p-4 text-left font-medium">
                  Name
                </th>
                <th className="whitespace-nowrap p-4 text-left font-medium">
                  Description
                </th>
                <th className="whitespace-nowrap p-4 font-medium text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-foreground">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, row) => (
                  <tr key={row} className="border-b last:border-0">
                    <td className="p-4" colSpan={3}>
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              ) : teams.length === 0 ? (
                <tr>
                  <td className="p-4 text-muted-foreground" colSpan={3}>
                    No teams created yet.
                  </td>
                </tr>
              ) : (
                teams.map((team, i) => (
                  <tr
                    key={team.id}
                    className={classNames(
                      "border-b last:border-0",
                      i % 2 !== 0 && "bg-card/75",
                    )}
                  >
                    <td className="p-4 font-medium">
                      <div className="flex items-center gap-2">
                        {team.name}
                        {team.managedByRules && (
                          <Badge variant="secondary">Managed By Rules</Badge>
                        )}
                      </div>
                    </td>
                    <td className="p-4 px-2 text-muted-foreground">
                      {team.description}
                    </td>
                    <td className="p-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          className={buttonVariants({
                            variant: "outline",
                            size: "icon",
                          })}
                        >
                          <EllipsisVerticalIcon className="h-5 w-5" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <TeamMembersDialog
                            team={team}
                            defaultOpen={searchParams?.get("team") === team.id}
                            Trigger={
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onSelect={(e) => e.preventDefault()}
                              >
                                {team.managedByRules
                                  ? "View members"
                                  : "Manage members"}
                              </DropdownMenuItem>
                            }
                          />
                          {team.managedByRules && (
                            <TeamRulesDialog
                              team={team}
                              onSuccess={() => mutate()}
                              Trigger={
                                <DropdownMenuItem
                                  className="cursor-pointer"
                                  onSelect={(e) => e.preventDefault()}
                                >
                                  Edit rules
                                </DropdownMenuItem>
                              }
                            />
                          )}
                          <TeamDialog
                            team={team}
                            onSuccess={() => mutate()}
                            Trigger={
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onSelect={(e) => e.preventDefault()}
                              >
                                Edit team
                              </DropdownMenuItem>
                            }
                          />
                          <DropdownMenuSeparator />
                          <Alert
                            onConfirm={() => handleDelete(team.id)}
                            title="Delete team"
                            description={`The team ${team.name} will be removed from all projects and repositories. Its members lose the access they had through this team. This cannot be undone.`}
                          >
                            <DropdownMenuItem
                              className="cursor-pointer"
                              onSelect={(e) => e.preventDefault()}
                            >
                              Delete team
                            </DropdownMenuItem>
                          </Alert>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex justify-end">
        <TeamDialog
          onSuccess={() => mutate()}
          Trigger={<Button data-testid="add-team-button">Create team</Button>}
        />
      </div>
    </Section>
  );
};

export default TeamsTable;
