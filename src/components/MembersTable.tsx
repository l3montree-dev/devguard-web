// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

// Copyright 2024 Tim Bastin, l3montree GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     https://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import { allowedActionsCheck, classNames } from "@/utils/common";
import { EllipsisVerticalIcon } from "@heroicons/react/24/outline";
import { DropdownMenuTrigger } from "@radix-ui/react-dropdown-menu";
import type { FunctionComponent } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { buttonVariants } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  getCurrentUserRole,
  isAdmin,
  useCurrentUserRole,
} from "@/hooks/useUserRole";
import type { OrganizationDetailsDTO } from "@/types/dto";
import { UserRole } from "@/types/view/vuln";
import { UserGroup } from "lucide-react";
import Link from "next/link";
import { useActiveOrg } from "@/hooks/useActiveOrg";

interface Props {
  members: Array<{
    id: string;
    name: string;
    avatarUrl?: string;
    role?: string;
    isTeam?: boolean;
    inheritedRole?: string;
  }>;
  onRemoveMember: (id: string) => void;
  onChangeMemberRole: (
    id: string,
    role: UserRole.Admin | UserRole.Member,
  ) => void;
}
const MembersTable: FunctionComponent<Props> = ({
  members,
  onRemoveMember,
  onChangeMemberRole,
}) => {
  const currentUser = useCurrentUser();
  const currentUserRole = useCurrentUserRole();
  const org = useActiveOrg();
  const isOrgAdmin = isAdmin(
    getCurrentUserRole(currentUser, org as OrganizationDetailsDTO),
  );

  return (
    <div>
      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead className={classNames("w-full text-left", "border-b bg-card")}>
            <tr className="">
              <th className="p-4">Avatar</th>
              <th className="p-4">Name</th>
              <th className="p-4">Role</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {members
              .filter(
                (m) =>
                  !(m.id.startsWith("gitlab") || m.id.startsWith("github")),
              )
              .map((m, i, arr) => {
                const canMakeAdmin = m.role === UserRole.Member;
                const canMakeMember =
                  m.role === UserRole.Admin &&
                  (!m.inheritedRole || m.inheritedRole === UserRole.Member);
                const canRemove = !m.inheritedRole;
                const canManageTeam = Boolean(m.isTeam) && isOrgAdmin;
                const hasActions =
                  canMakeAdmin || canMakeMember || canRemove || canManageTeam;
                return (
                  <tr
                    className={classNames(
                      i % 2 !== 0 && "bg-card/75",
                      i + 1 !== arr.length && "border-b",
                    )}
                    key={m.id}
                  >
                    <td className="p-4">
                      {m.isTeam ? (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
                          <UserGroup className="h-4 w-4" />
                        </div>
                      ) : (
                        <Avatar>
                          {Boolean(m?.avatarUrl) && (
                            <AvatarImage src={m?.avatarUrl} alt={m.name} />
                          )}

                          <AvatarFallback className="bg-secondary">
                            {m.name
                              .split(" ")
                              .slice(0, 2)
                              .map((n) => n.charAt(0).toUpperCase())
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {m.name}
                        {currentUser?.id === m.id && (
                          <Badge variant="default">It&apos;s you</Badge>
                        )}
                        {m.inheritedRole && m.inheritedRole === m.role && (
                          <Badge
                            variant="secondary"
                            title="This role is inherited from the organization or a parent project and can only be changed there"
                          >
                            Inherited
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="p-4 capitalize">
                      <Badge variant={"outline"} className="-px-2.5">
                        {m.role || "External"}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      {currentUser?.id === m.id ||
                      !allowedActionsCheck(currentUserRole, m.role) ||
                      !hasActions ? (
                        <span className="text-muted-foreground">
                          No actions
                        </span>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            data-testid="change-user-role"
                            className={buttonVariants({
                              variant: "outline",
                              size: "icon",
                            })}
                          >
                            <EllipsisVerticalIcon className="h-5 w-5" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            {canMakeAdmin && (
                              <DropdownMenuItem
                                className="cursor-pointer"
                                data-testid="make-user-admin"
                                onClick={() =>
                                  onChangeMemberRole(m.id, UserRole.Admin)
                                }
                              >
                                Make admin
                              </DropdownMenuItem>
                            )}

                            {canMakeMember && (
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() =>
                                  onChangeMemberRole(m.id, UserRole.Member)
                                }
                              >
                                Make member
                              </DropdownMenuItem>
                            )}

                            {(canMakeAdmin || canMakeMember) &&
                              (canManageTeam || canRemove) && (
                                <DropdownMenuSeparator />
                              )}
                            {canManageTeam && (
                              <DropdownMenuItem
                                className="cursor-pointer"
                                asChild
                              >
                                <Link
                                  className="text-inherit!"
                                  href={`/${org.slug}/settings/teams?team=${m.id}`}
                                >
                                  Manage team
                                </Link>
                              </DropdownMenuItem>
                            )}
                            {canRemove && (
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() => onRemoveMember(m.id)}
                              >
                                Remove
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      <div>
        <span className="text-xs text-muted-foreground">
          External members don&apos;t have any access to the projects, but can
          be used to track comments from external sources.
        </span>
      </div>
    </div>
  );
};

export default MembersTable;
