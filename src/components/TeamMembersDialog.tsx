// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import Alert from "@/components/common/Alert";
import { MultiselectCombobox } from "@/components/common/MultiselectCombobox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveOrg } from "@/hooks/useActiveOrg";
import { useMemberCandidates } from "@/hooks/useMemberCandidates";
import { useTeamMembers } from "@/hooks/useTeams";
import { toast } from "@/lib/toast";
import type { Team } from "@/services/teamService";
import { addTeamMembers, removeTeamMember } from "@/services/teamService";
import { Search, Trash2, UserPlus } from "lucide-react";
import { useState, type FunctionComponent, type ReactNode } from "react";

interface Props {
  team: Team;
  Trigger: ReactNode;
  defaultOpen?: boolean;
}

type Option = { value: string; label: string };

const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((n) => n.charAt(0).toUpperCase())
    .join("");

const TeamMembersDialog: FunctionComponent<Props> = ({
  team,
  Trigger,
  defaultOpen = false,
}) => {
  const org = useActiveOrg();
  const { candidates: allMembers } = useMemberCandidates();
  const [open, setOpen] = useState(defaultOpen);
  const [selected, setSelected] = useState<Option[]>([]);
  const [search, setSearch] = useState("");
  const {
    data: memberIds = [],
    isLoading,
    mutate,
  } = useTeamMembers(open ? org.slug : null, team.id);

  const memberIdSet = new Set(memberIds);
  const members = allMembers
    .filter((m) => memberIdSet.has(m.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  const candidates = allMembers.filter((m) => !memberIdSet.has(m.id));
  const visibleMembers = members.filter((m) =>
    m.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setSelected([]);
      setSearch("");
    }
    setOpen(next);
  };

  const handleAdd = async () => {
    try {
      await addTeamMembers(org.slug, team.id, {
        ids: selected.map((s) => s.value),
      });
    } catch {
      toast.error("Failed to add members");
      return;
    }
    toast.success(
      selected.length === 1
        ? "Member added"
        : `${selected.length} members added`,
    );
    setSelected([]);
    mutate();
  };

  const handleRemove = async (userID: string) => {
    try {
      await removeTeamMember(org.slug, team.id, userID);
    } catch {
      toast.error("Failed to remove member");
      return;
    }
    toast.success("Member removed");
    mutate();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{Trigger}</DialogTrigger>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {team.name}
            {!isLoading && (
              <Badge variant="secondary" className="gap-1">
                <span>{members.length}</span>
                <span>{members.length === 1 ? "member" : "members"}</span>
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            Members get access to every project and repository this team is part
            of.{" "}
            {team.managedByRules
              ? "Members are synced from the OIDC id token via the rules of this team and cannot be changed manually."
              : `Only members of ${org.name} can be added.`}
          </DialogDescription>
        </DialogHeader>

        {!team.managedByRules && (
          <section className="flex flex-col gap-2 rounded-lg border bg-card p-4">
            <h3 className="flex items-center gap-2 text-sm font-medium">
              <UserPlus className="h-4 w-4" />
              Add members
            </h3>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="flex-1">
                <MultiselectCombobox
                  placeholder={
                    candidates.length === 0
                      ? "All organization members are already in this team"
                      : "Search organization members..."
                  }
                  items={candidates.map((m) => ({
                    label: m.name,
                    value: m.id,
                  }))}
                  onSelect={(item) =>
                    setSelected((prev) =>
                      prev.some((el) => el.value === item.value)
                        ? prev.filter((el) => el.value !== item.value)
                        : prev.concat(item),
                    )
                  }
                  onRemove={(item) =>
                    setSelected((prev) =>
                      prev.filter((el) => el.value !== item.value),
                    )
                  }
                  values={selected}
                  emptyMessage="No members found"
                />
              </div>
              <Button onClick={handleAdd} disabled={selected.length === 0}>
                {selected.length > 1 ? `Add ${selected.length}` : "Add"}
              </Button>
            </div>
          </section>
        )}

        <section className="flex flex-col gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="overflow-hidden rounded-lg border">
            <ul className="h-96 divide-y overflow-y-auto text-sm">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <li key={i} className="flex items-center gap-3 p-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-48" />
                  </li>
                ))
              ) : visibleMembers.length === 0 ? (
                <li className="p-6 text-center text-muted-foreground">
                  {members.length === 0
                    ? "This team has no members yet."
                    : `No member matches "${search}".`}
                </li>
              ) : (
                visibleMembers.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-center justify-between gap-3 p-3 hover:bg-card/75"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        {Boolean(member.avatarUrl) && (
                          <AvatarImage
                            src={member.avatarUrl}
                            alt={member.name}
                          />
                        )}
                        <AvatarFallback className="bg-secondary text-xs">
                          {initials(member.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{member.name}</span>
                    </div>
                    {!team.managedByRules && (
                      <Alert
                        onConfirm={() => handleRemove(member.id)}
                        title="Remove member"
                        description={`${member.name} will lose the access they had through the team ${team.name}.`}
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Remove ${member.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </Alert>
                    )}
                  </li>
                ))
              )}
            </ul>
          </div>
        </section>
      </DialogContent>
    </Dialog>
  );
};

export default TeamMembersDialog;
