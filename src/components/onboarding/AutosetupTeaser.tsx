// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

import { Button } from "@/components/ui/button";
import { useActiveOrg } from "@/hooks/useActiveOrg";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { getCurrentUserRole, isAdmin } from "@/hooks/useUserRole";
import {
  ArrowRight,
  GitMerge,
  KeyRound,
  Sparkles,
  Webhook,
  Workflow,
} from "lucide-react";
import Link from "next/link";
import type { FunctionComponent } from "react";

const features = [
  { icon: Webhook, label: "Creates the project webhook" },
  { icon: KeyRound, label: "Adds the CI/CD variables" },
  { icon: Workflow, label: "Pushes the DevGuard pipeline" },
  { icon: GitMerge, label: "Opens a merge request" },
];

const AutosetupTeaser: FunctionComponent = () => {
  const org = useActiveOrg();
  const currentUser = useCurrentUser();
  const isOrgAdmin = isAdmin(getCurrentUserRole(currentUser, org));

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-dashed p-6">
      <div>
        <p className="flex items-center gap-2 font-semibold">
          <Sparkles className="h-4 w-4 text-primary" />
          Get started in seconds with Auto Setup
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          DevGuard integrates itself into your GitLab project.
        </p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {features.map((f) => (
          <li
            key={f.label}
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <f.icon className="h-4 w-4" />
            {f.label}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
        <span className="font-medium">
          Auto Setup requires a GitLab integration.
        </span>
        {isOrgAdmin ? (
          <Button size="sm" variant="outline" asChild>
            <Link href={`/${org.slug}/settings/integrations`}>
              Set up a GitLab integration
              <ArrowRight />
            </Link>
          </Button>
        ) : (
          <span className="text-muted-foreground">
            Ask an owner or admin of your organization to set one up.
          </span>
        )}
      </div>
    </div>
  );
};

export default AutosetupTeaser;
