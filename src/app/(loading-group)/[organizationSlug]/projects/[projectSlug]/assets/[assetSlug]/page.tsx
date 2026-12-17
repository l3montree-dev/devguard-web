// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";
import Section from "@/components/common/Section";
import Page from "@/components/Page";
import PageSkeleton from "@/components/PageSkeleton";
import "@xyflow/react/dist/style.css";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import type { FunctionComponent } from "react";
import { useAsset } from "../../../../../../../context/AssetContext";
import { useConfig } from "../../../../../../../context/ConfigContext";
import { useAutosetup } from "../../../../../../../hooks/useAutosetup";
import { useAssetUpdate } from "@/hooks/useAssetUpdate";
import { useCanAutosetup } from "@/hooks/useCanAutosetup";
import useDecodedParams from "../../../../../../../hooks/useDecodedParams";
import { isLoggedIn, useCurrentUserRole } from "@/hooks/useUserRole";
import {
  ArrowRight,
  Boxes,
  Code,
  Blocks,
  Info,
  KeyRound,
  ListChecks,
  PartyPopper,
  RefreshCw,
  Ship,
  FolderGit2,
  Ticket,
  Webhook,
  Workflow,
  Wrench,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import IssueTrackerConnect from "@/components/onboarding/IssueTrackerConnect";
import RepositorySelector from "@/components/guides/webhook-setup-carousel-slides/RepositorySelector";
import WebhookConnect from "@/components/onboarding/WebhookConnect";
import useScannerImage from "../../../../../../../hooks/useScannerImage";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { useActiveOrg } from "../../../../../../../hooks/useActiveOrg";
import { useAutoTour } from "@/hooks/useAutoTour";
import { repoSetupTourSteps } from "@/components/common/tours/repoSetupTour";
import OnboardingSteps from "@/components/onboarding/OnboardingSteps";
import ScanFileUpload from "@/components/onboarding/ScanFileUpload";
import ScannerOptionsFields from "@/components/guides/risk-scanner-carousel-slides/ScannerOptionsFields";
import { DevGuardCliInstructions } from "@/components/guides/risk-scanner-carousel-slides/DevGuardCliSlide";
import CiTokenSetup, {
  ciTokenInstructions,
  type TokenProvider,
} from "@/components/guides/risk-scanner-carousel-slides/CiTokenSetup";
import PipelineSnippet, {
  pipelineFileHint,
} from "@/components/guides/risk-scanner-carousel-slides/PipelineSnippet";
import type { Config } from "@/types/common";
import { toast } from "@/lib/toast";
import Autosetup from "@/components/Autosetup";
import AutosetupTeaser from "@/components/onboarding/AutosetupTeaser";

const DOCS = "https://docs.devguard.org";

const alternatives = [
  {
    icon: Code,
    title: "DevGuard CLI",
    description:
      "Run the same scans locally or in any other CI system and upload the results.",
    href: `${DOCS}/how-to-guides/scanning/scan-your-project/`,
  },
  {
    icon: Boxes,
    title: "DevGuard API",
    description: "Integrate DevGuard into your own tooling.",
    href: `${DOCS}/getting-started/use-devguard-api/`,
  },
  {
    icon: Ship,
    title: "Integrations and Connectors (e.g. Kubernetes)",
    description:
      "Wire it into your registry, bring it into your editor, or let AI agents work with it.",
    href: `https://devguard.org/ecosystem-projects`,
  },
];

const pipelineDocs: Record<TokenProvider, { label: string; href: string }> = {
  github: {
    label: "Scan with GitHub Actions",
    href: `${DOCS}/how-to-guides/scanning/scan-with-github-actions/`,
  },
  gitlab: {
    label: "Scan with GitLab CI",
    href: `${DOCS}/how-to-guides/scanning/scan-with-gitlab-ci/`,
  },
  other: {
    label: "Scan using the DevGuard CLI",
    href: `${DOCS}/how-to-guides/scanning/scan-your-project/`,
  },
};

const Index: FunctionComponent = () => {
  const role = useCurrentUserRole();
  const config = useConfig();
  const latestScannerImage = useScannerImage();
  const canAutosetup = useCanAutosetup();
  const autosetup = useAutosetup(
    canAutosetup,
    config.devguardApiUrlPublicInternet,
    "full",
  );
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useDecodedParams() as {
    organizationSlug: string;
    projectSlug: string;
    assetSlug: string;
  };
  const activeOrg = useActiveOrg();
  // check if we can redirect to the first ref
  const asset = useAsset();
  const handleAssetUpdate = useAssetUpdate();

  const [scannerConfig, setScannerConfig] = useState<Config>({
    "secret-scanning": true,
    sast: true,
    iac: true,
    sca: true,
    build: true,
    "container-scanning": true,
    push: true,
    sign: true,
    attest: true,
    sbom: false,
    sarif: false,
  });

  const [setupTab, setSetupTab] = useState<string>();

  useEffect(() => {
    if (!asset || asset.refs.length === 0) {
      return;
    }

    // redirect to the default ref
    let redirectTo = asset.refs.find((r) => r.defaultBranch);
    // if there is no default ref, redirect to the first one
    if (!redirectTo) {
      redirectTo = asset.refs[0];
    }
    let destination = `/${params.organizationSlug}/projects/${params.projectSlug}/assets/${params.assetSlug}/refs/${redirectTo.slug}`;
    const startTour = searchParams?.get("startTour");
    if (startTour) {
      destination += `?startTour=${startTour}`;
    }
    router.replace(destination);
  }, [
    asset,
    params.organizationSlug,
    params.projectSlug,
    params.assetSlug,
    router,
    searchParams,
  ]);

  const showSetupCards = Boolean(
    asset && asset.refs.length === 0 && isLoggedIn(role),
  );

  useAutoTour("repo-setup", showSetupCards ? repoSetupTourSteps : []);

  if (!asset) {
    return <PageSkeleton />;
  }
  if (asset.refs.length > 0) {
    return <PageSkeleton />;
  }

  const onUploaded = (destination: string) => {
    // hard navigation - a fresh asset has a cached 404 for its refs
    window.location.href = destination;
  };

  // assets synced from an external entity provider - gitlab and opencode, both are GitLab instances
  const isSyncedFromGitLab = Boolean(asset.externalEntityProviderId);
  const isGitLab = isSyncedFromGitLab || asset.repositoryProvider === "gitlab";

  // "other" for "no repository provider", a CI DevGuard has no template for
  const repositoryProvider: TokenProvider = isGitLab
    ? "gitlab"
    : asset.repositoryProvider === "github"
      ? "github"
      : "other";

  const customSetup = (
    <div data-tour="onboarding-steps">
      <OnboardingSteps
        hint="Integrate DevGuard into your CI/CD pipeline to scan on every push."
        storageKey={`devguard:onboarding:${asset.id}`}
        steps={[
          // synced assets are always gitlab, build-platform selection step is hidden as in settings
          ...(isSyncedFromGitLab
            ? []
            : [
                {
                  id: "build-platform",
                  icon: Blocks,
                  title: "Choose your build platform",
                  summary: "Where does your CI/CD pipeline run?",
                  description:
                    "DevGuard generates the pipeline configuration for the platform you choose.",
                  content: (
                    <ToggleGroup
                      type="single"
                      variant="outline"
                      className="grid max-w-2xl items-stretch gap-3 sm:grid-cols-3"
                      value={repositoryProvider}
                      onValueChange={(v) => {
                        if (v) {
                          handleAssetUpdate({
                            // the API turns an empty string to NULL
                            repositoryProvider: v === "other" ? "" : v,
                          }).catch(() =>
                            toast.error("Could not update the build platform"),
                          );
                        }
                      }}
                    >
                      {[
                        {
                          value: "github",
                          logo: "/assets/github.svg",
                          title: "GitHub Actions",
                          description: "Adds a workflow to .github/workflows",
                        },
                        {
                          value: "gitlab",
                          logo: "/assets/gitlab.svg",
                          title: "GitLab CI/CD",
                          description: "Adds jobs to your .gitlab-ci.yml",
                        },
                        {
                          value: "other",
                          icon: Wrench,
                          title: "Other",
                          description: "Using another CI system?",
                        },
                      ].map((p) => {
                        const showAutoSetup =
                          canAutosetup &&
                          p.value === "gitlab" &&
                          repositoryProvider === "gitlab";
                        return (
                          <div key={p.value} className="relative flex flex-col">
                            <ToggleGroupItem
                              value={p.value}
                              data-testid={`build-platform-${p.value}`}
                              className={cn(
                                "h-auto w-full flex-1 flex-col gap-1.5 px-4 py-3 [&_svg]:size-6 data-[state=on]:border-primary data-[state=on]:bg-primary/5",
                                showAutoSetup && "rounded-b-none",
                              )}
                            >
                              {p.icon ? (
                                <p.icon className="mb-1 h-6 w-6" />
                              ) : (
                                <img
                                  src={p.logo}
                                  alt=""
                                  className={cn(
                                    "mb-1 h-6 w-6",
                                    p.value === "github" && "dark:invert",
                                  )}
                                />
                              )}
                              <span className="text-sm font-semibold">
                                {p.title}
                              </span>
                              <span className="text-xs font-normal text-muted-foreground">
                                {p.description}
                              </span>
                            </ToggleGroupItem>
                            {showAutoSetup && (
                              <button
                                type="button"
                                onClick={() => setSetupTab("auto-setup")}
                                className="flex w-full items-center justify-center gap-1 rounded-b-md border border-t-0 border-primary bg-primary/5 px-3 py-1 text-xs font-medium text-primary animate-in fade-in hover:underline sm:absolute sm:inset-x-0 sm:top-full"
                              >
                                Auto Setup available
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </ToggleGroup>
                  ),
                },
              ]),
          {
            id: "select-scans",
            icon: ListChecks,
            title:
              repositoryProvider === "other"
                ? "Run the DevGuard CLI"
                : "Select your scans",
            summary:
              repositoryProvider === "other"
                ? "Scan your project with the DevGuard CLI."
                : "Choose the scans DevGuard should run in your pipeline.",
            description:
              repositoryProvider === "other"
                ? "Run the DevGuard CLI in your pipeline or locally to scan your project."
                : "Choose from our curated list of scan and scanner setups to integrate.",
            content:
              repositoryProvider === "other" ? (
                <DevGuardCliInstructions
                  scannerImage={latestScannerImage}
                  variant="onCard"
                />
              ) : (
                <ScannerOptionsFields
                  config={scannerConfig}
                  setConfig={setScannerConfig}
                  variant="onCard"
                />
              ),
          },
          {
            id: "add-token",
            icon: KeyRound,
            title: "Add the DevGuard token",
            summary:
              "Store a DevGuard token as a secret in your CI/CD settings.",
            description:
              repositoryProvider === "other" ? undefined : (
                <>
                  <span className="font-medium text-foreground">
                    {ciTokenInstructions[repositoryProvider].title}
                  </span>
                  <br />
                  {ciTokenInstructions[repositoryProvider].description}
                </>
              ),
            content: (
              <CiTokenSetup provider={repositoryProvider} variant="onCard" />
            ),
            docs:
              repositoryProvider === "other"
                ? [
                    {
                      label: "DevGuard API Personal Access Tokens",
                      href: `${DOCS}/getting-started/use-devguard-api/`,
                    },
                  ]
                : undefined,
          },
          {
            id: "add-pipeline",
            icon: Workflow,
            title: "Add the pipeline",
            summary:
              "Add the DevGuard jobs to your pipeline and push to run your first scan.",
            description:
              repositoryProvider === "other" ? undefined : pipelineFileHint,
            content:
              repositoryProvider === "other" ? (
                <Alert>
                  <Info />
                  <AlertTitle>
                    No pipeline template for your CI system
                  </AlertTitle>
                  <AlertDescription>
                    DevGuard generates pipeline configuration templates for
                    GitHub Actions and GitLab CI/CD. For other CI systems, run
                    the DevGuard CLI commands from step 2 in your pipeline, or
                    use one of the alternatives below.
                  </AlertDescription>
                </Alert>
              ) : (
                <PipelineSnippet
                  scannerImage={latestScannerImage}
                  gitInstance={
                    repositoryProvider === "github" ? "GitHub" : "Gitlab"
                  }
                  config={scannerConfig}
                  orgSlug={activeOrg.slug}
                  projectSlug={params.projectSlug}
                  assetSlug={asset.slug}
                  apiUrl={config.devguardApiUrlPublicInternet}
                  frontendUrl={config.frontendUrl}
                  devguardCIComponentBase={config.devguardCIComponentBase}
                  variant="onCard"
                />
              ),
            docs: [
              pipelineDocs[repositoryProvider],
              {
                label: "Branches, tags and artifacts",
                href: `${DOCS}/how-to-guides/scanning/branches-tags-and-artifacts/`,
              },
            ],
          },
          {
            id: "issue-tracker",
            icon: Ticket,
            title: "Connect your issue tracker",
            summary:
              "Let DevGuard create tickets in GitHub, GitLab, Redmine or Jira.",
            description: isSyncedFromGitLab
              ? "Whenever DevGuard detects a new risk, it creates a ticket in your project. Invite the DevGuard Bot, so it is allowed to do so."
              : "Whenever DevGuard detects a new risk, it creates a ticket in your issue tracker. There you can work on the risk and even use slash commands to apply mitigation strategies.",
            content: <IssueTrackerConnect variant="onCard" />,
            docs: [
              {
                label: "Jira Integration",
                href: `${DOCS}/explanations/integrations/jira-integration/`,
              },
              {
                label: "GitLab Ticket Sync",
                href: `${DOCS}/how-to-guides/integrations/gitlab/ticket-sync/`,
              },
            ],
          },
          // synced assets are already linked to their repository
          ...(isSyncedFromGitLab
            ? []
            : [
                {
                  id: "select-repository",
                  icon: FolderGit2,
                  title: "Select the repository",
                  summary:
                    "Choose where DevGuard creates the tickets for this repository.",
                  description:
                    "Connect this repository with a repository or project of your issue tracker.",
                  content: (
                    <RepositorySelector
                      repositoryId={asset.repositoryId}
                      repositoryName={asset.repositoryName}
                      variant="onCard"
                    />
                  ),
                },
              ]),
          {
            id: "add-webhook",
            icon: Webhook,
            title: "Add the webhook",
            summary: "Keep tickets and risks in sync in both directions.",
            description:
              "Your issue tracker sends ticket updates to DevGuard via a webhook. Select your issue tracker to see how to set it up.",
            content: (
              <div className="flex flex-col gap-6">
                <WebhookConnect variant="onCard" />
                <Alert className="border-primary/40 bg-primary/5">
                  <PartyPopper />
                  <AlertTitle>You are all set!</AlertTitle>
                  <AlertDescription>
                    Once your pipeline has finished running, reload this page to
                    see the first results.
                  </AlertDescription>
                </Alert>
              </div>
            ),
            actions: (
              <Button onClick={() => window.location.reload()}>
                <RefreshCw className="mr-1 h-4 w-4" />
                Reload page
              </Button>
            ),
          },
        ]}
      />
    </div>
  );

  return (
    <Page title="Welcome to DevGuard!">
      {isLoggedIn(role) ? (
        <Section primaryHeadline forceVertical title="Welcome to DevGuard 🚀">
          {/* assets of external entity providers support the auto-setup, which
          takes care of all onboarding steps at once - the custom setup is
          the manual alternative */}
          <Tabs
            value={
              setupTab ?? (isSyncedFromGitLab ? "auto-setup" : "custom-setup")
            }
            onValueChange={setSetupTab}
          >
            <TabsList>
              <TabsTrigger value="custom-setup">Custom Setup</TabsTrigger>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <TabsTrigger value="auto-setup" disabled={!isGitLab}>
                      Auto Setup
                    </TabsTrigger>
                  </span>
                </TooltipTrigger>
                {!isGitLab && (
                  <TooltipContent>
                    Auto Setup is only available for GitLab. Choose GitLab CI/CD
                    as your build platform to use it.
                  </TooltipContent>
                )}
              </Tooltip>
            </TabsList>
            <TabsContent value="custom-setup" className="mt-4">
              {customSetup}
            </TabsContent>
            <TabsContent value="auto-setup" className="mt-4">
              {canAutosetup ? (
                <Autosetup {...autosetup} />
              ) : (
                <AutosetupTeaser />
              )}
            </TabsContent>
          </Tabs>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-tour="onboarding-upload" className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg">
                  Already have a report?
                </CardTitle>
                <CardDescription>
                  Upload a CycloneDX SBOM, a SARIF report or a VEX document. The
                  file type is detected automatically.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col">
                <ScanFileUpload
                  onUploaded={onUploaded}
                  showOptions={false}
                  variant="onCard"
                />
              </CardContent>
            </Card>
            <Card data-tour="onboarding-alternatives">
              <CardHeader>
                <CardTitle className="text-lg">
                  Other ways to get started
                </CardTitle>
                <CardDescription>
                  Not using GitHub Actions or GitLab CI/CD? These guides show
                  alternative setups.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ItemGroup className="gap-2">
                  {alternatives.map((a) => (
                    <Item key={a.title} variant="outline" size="sm">
                      <ItemMedia variant="icon">
                        <a.icon />
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>{a.title}</ItemTitle>
                        <ItemDescription>{a.description}</ItemDescription>
                      </ItemContent>
                      <ItemActions>
                        <Button size="xs" variant="outline" asChild>
                          <a
                            href={a.href}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Docs
                          </a>
                        </Button>
                      </ItemActions>
                    </Item>
                  ))}
                </ItemGroup>
              </CardContent>
            </Card>
          </div>
        </Section>
      ) : (
        <Section
          primaryHeadline
          forceVertical
          description="There is not any data to show yet."
          title="This Repository is empty"
        >
          <div></div>
        </Section>
      )}
    </Page>
  );
};
export default Index;
