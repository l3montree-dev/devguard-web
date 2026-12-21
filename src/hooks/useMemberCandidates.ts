// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { useActiveOrg } from "@/hooks/useActiveOrg";
import type { components } from "@/types/api/generated";

type User = components["schemas"]["dtos.User"];
type MemberRef = components["schemas"]["dtos.MemberRef"];

export const toMemberRef = (user: Pick<User, "id" | "pending">): MemberRef => ({
  id: user.id,
  type: user.pending ? "invitation" : "user",
});

export const useMemberCandidates = () => {
  const org = useActiveOrg();
  const emails = new Map(org.invitedMembers?.map((i) => [i.id, i.email]));

  const candidates = [
    ...org.members,
    ...(org.invitedMembers ?? [])
      .filter((i) => i.invitationStatus === "pending")
      .map((i): User => ({
        id: i.id,
        name: `${i.email} (pending)`,
        avatarUrl: "",
        role: "member",
        pending: true,
        inheritedRole: "",
      })),
  ];

  const resolve = (user: User) =>
    user.pending ? { ...user, name: `${emails.get(user.id)} (pending)` } : user;

  return { candidates, resolve };
};
