// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import Alert from "@/components/common/Alert";
import ListItem from "@/components/common/ListItem";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { innerCardClassName, type Surface } from "@/lib/surface";
import {
  deleteGitlabIntegration,
  deleteJiraIntegration,
  deleteRedmineIntegration,
} from "@/services/organizationService";
import type { OrganizationDetailsDTO } from "@/types/dto";
import type { ExternalTicketProvider } from "@/types/common";
import { InfoIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useUpdateOrganization } from "../../context/OrganizationContext";
import { useActiveOrg } from "../../hooks/useActiveOrg";

interface ProviderSetupProps {
  selectedProvider: ExternalTicketProvider;
  activeOrg: OrganizationDetailsDTO;
  api?: {
    scrollTo: (index: number) => void;
  };
  isLoadingRepositories: boolean;
  selectRepoSlideIndex: number;
  prevIndex: number;
  providerIntegrationSlideIndex: number;
  // renders back/ continue to navigate the carousel - disable when used outside of one
  showNavigation?: boolean;
  // replaces the carousel navigation of the "add another" button
  onAddAnother?: () => void;
  // the surface the list is rendered on
  variant?: Surface;
}

export default function ProviderSetup({
  selectedProvider,
  activeOrg: activeOrgProp,
  api,
  providerIntegrationSlideIndex,
  prevIndex,
  selectRepoSlideIndex,
  isLoadingRepositories,
  showNavigation = true,
  onAddAnother,
  variant,
}: ProviderSetupProps) {
  // Use hook to get reactive organization from context.
  const activeOrgFromContext = useActiveOrg();
  const updateOrganization = useUpdateOrganization();

  // Use context value if available, otherwise fallback to prop (for backward compatibility)
  const activeOrg = activeOrgFromContext || activeOrgProp;

  const handleDelete = async (id: string) => {
    let deleted = true;
    try {
      await deleteGitlabIntegration(activeOrg.slug, id);
    } catch {
      deleted = false;
    }

    if (deleted) {
      // Update the organization context with the filtered integrations
      updateOrganization((prev) => {
        if (!prev.organization) {
          return prev; // Don't update if organization is invalid
        }
        return {
          ...prev,
          organization: {
            ...prev.organization,
            gitLabIntegrations: prev.organization.gitLabIntegrations.filter(
              (i) => i.id !== id,
            ),
          },
        };
      });
    }
  };

  const handleDeleteJira = async (id: string) => {
    let deleted = true;
    try {
      await deleteJiraIntegration(activeOrg.slug, id);
    } catch {
      deleted = false;
    }

    if (deleted) {
      updateOrganization((prev) => {
        if (!prev.organization) {
          return prev;
        }
        return {
          ...prev,
          organization: {
            ...prev.organization,
            jiraIntegrations: prev.organization.jiraIntegrations.filter(
              (i) => i.id !== id,
            ),
          },
        };
      });
    }
  };

  const handleDeleteRedmine = async (id: string) => {
    let deleted = true;
    try {
      await deleteRedmineIntegration(activeOrg.slug, id);
    } catch {
      deleted = false;
    }

    if (deleted) {
      updateOrganization((prev) => {
        if (!prev.organization) {
          return prev;
        }
        return {
          ...prev,
          organization: {
            ...prev.organization,
            redmineIntegrations: prev.organization.redmineIntegrations.filter(
              (i) => i.id !== id,
            ),
          },
        };
      });
    }
  };

  const providerIntegrationPresent =
    activeOrg.githubAppInstallations.length > 0 ||
    activeOrg.gitLabIntegrations.length > 0 ||
    activeOrg.jiraIntegrations.length > 0 ||
    activeOrg.redmineIntegrations.length > 0;

  return (
    <div>
      <p className="mb-4 flex items-center text-sm text-muted-foreground mt-4">
        <InfoIcon className="h-4 w-4 mr-2" />
        {providerIntegrationPresent
          ? "You have already configured some provider(s). You can manage them below."
          : "You have not configured any providers yet. Please connect one by continuing the setup flow."}
      </p>
      {activeOrg.githubAppInstallations?.map((installation) => (
        <ListItem
          className={cn("mb-4", innerCardClassName(variant))}
          key={installation.installationId}
          Title={
            <>
              <img
                alt={installation.targetLogin}
                src={installation.targetAvatarUrl}
                className="mr-2 inline-block h-6 w-6 rounded-full"
              />
              {installation.targetLogin}
            </>
          }
          Description={
            "DevGuard uses a GitHub App to access your repositories and interact with your code."
          }
          Button={
            <Link
              target="_blank"
              className={cn(
                buttonVariants({ variant: "secondary" }),
                "!text-secondary-foreground hover:no-underline",
              )}
              href={installation.settingsUrl}
            >
              Manage GitHub App
            </Link>
          }
        />
      ))}
      {activeOrg.gitLabIntegrations.map((integration) => (
        <ListItem
          className={cn("mb-4", innerCardClassName(variant))}
          key={integration.id}
          Title={
            <>
              <div className="flex flex-row items-center">
                <Image
                  src="/assets/gitlab.svg"
                  alt="GitHub"
                  width={20}
                  height={20}
                  className="mr-2 inline-block"
                />
                {integration.name}
              </div>
            </>
          }
          Description={
            "DevGuard uses an Access-Token to access your repositories and interact with your code."
          }
          Button={
            <Alert
              title="Delete integration"
              description="Are you sure you want to delete this integration? This cannot be undone."
              confirmLabel="Delete"
              onConfirm={() => handleDelete(integration.id)}
            >
              <Button variant="destructiveOutline">Delete</Button>
            </Alert>
          }
        />
      ))}
      {activeOrg.jiraIntegrations?.map((integration) => (
        <ListItem
          className={cn("mb-4", innerCardClassName(variant))}
          key={integration.id}
          Title={
            <div className="flex flex-row items-center">
              <Image
                src="/assets/jira-svgrepo-com.svg"
                alt="Jira"
                width={20}
                height={20}
                className="mr-2 inline-block"
              />
              {integration.name}
            </div>
          }
          Description={
            "DevGuard uses an Access-Token to access your Jira projects and interact with your issues."
          }
          Button={
            <Alert
              title="Delete integration"
              description="Are you sure you want to delete this integration? This cannot be undone."
              confirmLabel="Delete"
              onConfirm={() => handleDeleteJira(integration.id)}
            >
              <Button variant="destructiveOutline">Delete</Button>
            </Alert>
          }
        />
      ))}
      {activeOrg.redmineIntegrations.map((integration) => (
        <ListItem
          className={cn("mb-4", innerCardClassName(variant))}
          key={integration.id}
          Title={
            <div className="flex flex-row items-center">
              <Image
                src="/assets/provider-icons/redmine.svg"
                alt="Redmine"
                width={20}
                height={20}
                className="mr-2 inline-block"
              />
              {integration.name}
            </div>
          }
          Description={
            "DevGuard uses an API access key to access your Redmine projects and interact with your issues."
          }
          Button={
            <Alert
              title="Delete integration"
              description="Are you sure you want to delete this integration? This cannot be undone."
              confirmLabel="Delete"
              onConfirm={() => handleDeleteRedmine(integration.id)}
            >
              <Button variant="destructiveOutline">Delete</Button>
            </Alert>
          }
        />
      ))}
      {providerIntegrationPresent && (
        <div className="mb-4 flex flex-col items-end">
          <Button
            onClick={() =>
              onAddAnother
                ? onAddAnother()
                : api?.scrollTo(providerIntegrationSlideIndex)
            }
            variant={"secondary"}
          >
            Add another{" "}
            {selectedProvider === "github"
              ? "GitHub App"
              : selectedProvider === "jira"
                ? "Jira Integration"
                : selectedProvider === "redmine"
                  ? "Redmine Integration"
                  : "GitLab Integration"}
          </Button>
        </div>
      )}
      {showNavigation && (
        <div className="mt-10 flex flex-row gap-2 justify-end">
          <Button
            variant={"secondary"}
            onClick={() => {
              api?.scrollTo(prevIndex);
            }}
          >
            Back
          </Button>

          <Button
            disabled={selectedProvider === undefined || isLoadingRepositories}
            onClick={() => {
              providerIntegrationPresent
                ? api?.scrollTo(selectRepoSlideIndex)
                : api?.scrollTo(providerIntegrationSlideIndex);
            }}
          >
            {isLoadingRepositories ? "Loading Repositories..." : "Continue"}
          </Button>
        </div>
      )}
    </div>
  );
}
