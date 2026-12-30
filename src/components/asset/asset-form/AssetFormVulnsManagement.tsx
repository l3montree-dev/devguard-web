// Copyright 2026 L3montree GmbH.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { useArtifacts } from "@/hooks/useArtifacts";
import ListItem from "@/components/common/ListItem";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AsyncButton, Button } from "@/components/ui/button";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useConfig } from "@/context/ConfigContext";
import { TUNNEL_BASE_URL } from "@/services/apiClient";
import { useActiveOrg } from "@/hooks/useActiveOrg";
import { useActiveProject } from "@/hooks/useActiveProject";
import type { ArtifactDTO, AssetVersionDTO } from "@/types/dto";
import { AlertTriangle, Info, Ticket } from "lucide-react";
import { InputWithButton } from "@/components/ui/input-with-button";
import React, { type FunctionComponent, useMemo, useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { createUpdateHandler } from "./createUpdateHandler";
import type { AssetFormValues } from "@/types/view/asset";

import { cn } from "@/lib/utils";
import { useActiveAsset } from "../../../hooks/useActiveAsset";
import { validateArtifactNameAgainstPurlSpec } from "../../../utils/common";
import { ClipboardDocumentIcon } from "@heroicons/react/20/solid";
import { toast } from "@/lib/toast";
import { BranchTagSelector } from "@/components/BranchTagSelector";
import { SimpleArtifactSelector } from "@/components/ArtifactSelector";
import WebhookSetupTicketIntegrationDialog from "@/components/guides/WebhookSetupTicketIntegrationDialog";
import CelCodeBlock from "@/components/common/CelCodeBlock";
import type { Diagnostic } from "@codemirror/lint";

interface Props {
  form: UseFormReturn<AssetFormValues, any, AssetFormValues>;
  assetId?: string;
  onUpdate?: (values: Partial<AssetFormValues>) => Promise<void>;
}

const exampleRules = [
  {
    label: `Report CVSS of 7+ on the latest release`,
    rule: `ref.isLatestTagBySemverStable && vuln.cve != null && vuln.cve.cvss >= 7`,
  },
  {
    label: `Report CVSS of 8+ on the default branch`,
    rule: `ref.defaultBranch && vuln.cve != null && vuln.cve.cvss >= 8`,
  },
  {
    label: `Report risk of 7+ on default branch and latest release`,
    rule: `(ref.defaultBranch || ref.isLatestTagBySemverStable) && vuln.riskAssessment != null && vuln.riskAssessment >= 7`,
  },
  {
    label: `Report env risk of 8+ on release branches`,
    rule: `ref.name.startsWith("release/") && vuln.cve != null && vuln.cve.risk.withEnvironment >= 8`,
  },
  {
    label: `Report CVSS of 9+ on the latest tag of each major version`,
    rule: `ref.isLatestTagBySemverInMajor && vuln.cve != null && vuln.cve.cvss >= 9`,
  },
  {
    label: `Report fixable vulns with EPSS of 10%+ on default branch and latest release`,
    rule: `(ref.defaultBranch || ref.isLatestTagBySemverStable) && vuln.componentFixedVersion != null && vuln.cve != null && vuln.cve.epss != null && vuln.cve.epss >= 0.1`,
  },
];

const EnableTicketRange: FunctionComponent<Props> = ({ form, assetId }) => {
  const enableTicketRange = form.watch("enableTicketRange");
  const asset = useActiveAsset();
  const isIssueTrackerConnected = Boolean(
    asset?.repositoryId || asset?.externalEntityProviderId,
  );
  const [ticketSyncDialogOpen, setTicketSyncDialogOpen] = useState(false);
  const [rulesHelpOpen, setRulesHelpOpen] = useState(false);

  const handleCelValidation = (isValid: boolean, diagnostics: Diagnostic[]) => {
    if (isValid) {
      form.clearErrors("ticketRangeCelExpression");
    } else {
      form.setError("ticketRangeCelExpression", {
        message: diagnostics[0]?.message || "Invalid CEL expression",
      });
    }
  };

  return (
    <FormField
      control={form.control}
      name="enableTicketRange"
      render={({ field }) => (
        <FormItem>
          <ListItem
            Description="Enables automatic ticket creation for vulnerabilities. Be aware that this will create tickets for all vulnerabilities matching the CEL rule, which may result in a large number of tickets being created."
            Title="Reporting range"
            Button={
              <FormControl>
                <Switch
                  data-testid="reporting-range"
                  checked={field.value}
                  disabled={!isIssueTrackerConnected && !field.value}
                  onCheckedChange={(v) => {
                    form.setValue("enableTicketRange", v, {
                      shouldDirty: true,
                    });
                    if (!v) {
                      form.setValue("ticketRangeCelExpression", "", {
                        shouldDirty: true,
                      });
                      form.clearErrors("ticketRangeCelExpression");
                    } else {
                      form.resetField("ticketRangeCelExpression");
                    }
                  }}
                />
              </FormControl>
            }
          >
            {(assetId || enableTicketRange) && (
              <div className="space-y-6">
                {assetId && (
                  <>
                    {(!isIssueTrackerConnected || enableTicketRange) && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setTicketSyncDialogOpen(true)}
                      >
                        <Ticket className="mr-2 h-4 w-4" />
                        {isIssueTrackerConnected
                          ? "Update issue tracker"
                          : "Connect issue tracker"}
                      </Button>
                    )}
                    {!isIssueTrackerConnected && (
                      <p className="text-xs text-primary">
                        You first have to connect an issue tracker to use this
                        feature.
                      </p>
                    )}
                    <WebhookSetupTicketIntegrationDialog
                      open={ticketSyncDialogOpen}
                      onOpenChange={setTicketSyncDialogOpen}
                    />
                  </>
                )}
                {enableTicketRange && (
                  <div className="space-y-6">
                    <div className="flex justify-end gap-4">
                      <button
                        type="button"
                        onClick={() => setRulesHelpOpen((v) => !v)}
                        className="text-xs text-muted-foreground underline hover:text-foreground"
                      >
                        {rulesHelpOpen
                          ? "Hide example rules"
                          : "Show example rules"}
                      </button>
                      <a
                        href="https://docs.devguard.org/reference/vex-cel-reference/"
                        target="_blank"
                        className="text-xs text-muted-foreground underline hover:text-foreground"
                      >
                        Learn more about CEL rules
                      </a>
                    </div>
                    {rulesHelpOpen && (
                      <div className="grid gap-3 md:grid-cols-2">
                        {exampleRules.map(({ label, rule }) => (
                          <CelCodeBlock
                            key={label}
                            value={rule}
                            label={label}
                            language="cel-ticket-range"
                            readOnly
                          />
                        ))}
                      </div>
                    )}
                    <FormField
                      name="ticketRangeCelExpression"
                      control={form.control}
                      render={({ field: celField }) => (
                        <FormItem>
                          <CelCodeBlock
                            value={celField.value ?? ""}
                            onChange={celField.onChange}
                            onValidation={handleCelValidation}
                            language="cel-ticket-range"
                            placeholder={`// Create a ticket when the expression is true, e.g.:\n// ref.defaultBranch && vuln.cve != null && vuln.cve.cvss >= 8\n// ref.isLatestTagBySemverStable && vuln.riskAssessment != null && vuln.riskAssessment >= 7\n// vuln.cve != null && vuln.cve.epss != null && vuln.cve.epss > 0.1`}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}
              </div>
            )}
          </ListItem>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

const CVSSBadgePreview: FunctionComponent<{
  badgePreviewUrl: string;
  publicBadgeUrl?: string;
  copyable: boolean;
}> = ({ badgePreviewUrl, publicBadgeUrl, copyable }) => {
  const handleCopy = async () => {
    if (!publicBadgeUrl) return;
    try {
      await navigator.clipboard.writeText(publicBadgeUrl);
      toast("Copied to clipboard", {
        description:
          "The CVSS Badge URL has been copied. Use the badge in your README or other documentation.",
      });
    } catch {
      toast("Failed to copy to clipboard", {
        description:
          "We couldn't access your clipboard. Please copy the CVSS Badge URL manually.",
      });
    }
  };

  return (
    <div className="flex flex-row items-center gap-3 rounded-md border bg-background/70 p-2 justify-between dark:border-foreground/10 dark:bg-input">
      <img src={badgePreviewUrl} alt="CVSS Badge" />
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!copyable || !publicBadgeUrl}
          onClick={handleCopy}
          aria-label="Copy CVSS badge URL"
          className="disabled:opacity-50"
        >
          <ClipboardDocumentIcon className="mr-2 h-4 w-4" />
          Copy badge URL
        </Button>
      </div>
    </div>
  );
};

const RefArtifactSelector: FunctionComponent<{
  refs: AssetVersionDTO[];
  initialVersionSlug?: string;
  artifacts?: ArtifactDTO[];
  selectedVersionSlug: string;
  selectedArtifact: string;
  onSelectVersion: (slug: string) => void;
  onSelectArtifact: (artifact: string) => void;
}> = ({
  refs,
  initialVersionSlug,
  artifacts,
  selectedVersionSlug,
  selectedArtifact,
  onSelectVersion,
  onSelectArtifact,
}) => {
  const { branches, tags } = useMemo(
    () => ({
      branches: refs.filter((r) => r.type === "branch"),
      tags: refs.filter((r) => r.type === "tag"),
    }),
    [refs],
  );

  const artifactNames = useMemo(
    () => artifacts?.map((a) => a.artifactName) ?? [],
    [artifacts],
  );

  return (
    <div className="flex flex-row flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium">Branch / Tag</label>
        <BranchTagSelector
          branches={branches}
          tags={tags}
          initialSlug={initialVersionSlug}
          disableNavigateToRefInsteadCall={(v) => onSelectVersion(v.slug)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium">Artifact</label>
        <SimpleArtifactSelector
          artifacts={artifactNames}
          selectedArtifact={selectedArtifact || undefined}
          onSelect={(a) => onSelectArtifact(a ?? "")}
          assetVersionSlug={selectedVersionSlug || undefined}
        />
      </div>
    </div>
  );
};

const artifactEndpoints = [
  { label: "SBOM (CycloneDX)", file: "sbom.json", nameKey: "sbom-url" },
  { label: "VEX (CycloneDX)", file: "vex.json", nameKey: "vex-url" },
  { label: "VEX (OpenVEX)", file: "openvex.json", nameKey: "openvex-url" },
  { label: "VEX (CSAF)", file: "csaf.json", nameKey: "csaf-url" },
];

export const AssetFormVulnsManagement: FunctionComponent<Props> = ({
  form,
  assetId,
  onUpdate: handleUpdate,
}) => {
  const devguardApiUrl = useConfig().devguardApiUrlPublicInternet;
  const org = useActiveOrg();
  const project = useActiveProject();
  const asset = project?.assets.find((a) => a.id === assetId);
  const refs = useActiveAsset().refs;
  const defaultBranch = refs.find((ref) => ref.defaultBranch);
  const [selectedVersionSlug, setSelectedVersionSlug] = useState(
    defaultBranch?.slug ?? "",
  );
  const [selectedArtifact, setSelectedArtifact] = useState("");
  const orgSlug = org.slug;
  const projectSlug = project?.slug;
  const assetSlug = asset?.slug;
  const { data: artifacts } = useArtifacts(
    {
      organization: orgSlug,
      projectSlug: projectSlug ?? "",
      assetSlug: assetSlug ?? "",
      assetVersionSlug: selectedVersionSlug ?? "",
    },
    Boolean(selectedVersionSlug && assetSlug && projectSlug),
  );

  // Clear selected artifact whenever the selected version changes
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedArtifact("");
  }, [selectedVersionSlug]);

  // Auto-select first artifact when artifacts load, but only if there is no valid selection
  React.useEffect(() => {
    if (!artifacts || artifacts.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedArtifact("");
      return;
    }

    const hasCurrentSelection =
      !!selectedArtifact &&
      artifacts.some((artifact) => artifact.artifactName === selectedArtifact);

    if (!hasCurrentSelection) {
      setSelectedArtifact(artifacts[0].artifactName);
    }
  }, [artifacts, selectedArtifact]);

  const selectedVersion = refs.find((ref) => ref.slug === selectedVersionSlug);

  const purlValidation = React.useMemo(
    () => validateArtifactNameAgainstPurlSpec(selectedArtifact),
    [selectedArtifact],
  );

  const basePath =
    selectedVersionSlug && selectedArtifact
      ? `${devguardApiUrl}/api/v1/public/${assetId}/refs/${selectedVersionSlug}/artifacts/${encodeURIComponent(selectedArtifact)}`
      : undefined;

  const publicBadgeUrl = basePath ? `${basePath}/badges/cvss/` : undefined;

  const assetApiPath = `${TUNNEL_BASE_URL}/organizations/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}`;
  const badgePreviewUrl =
    selectedVersionSlug && selectedArtifact
      ? `${assetApiPath}/refs/${selectedVersionSlug}/artifacts/${encodeURIComponent(selectedArtifact)}/badges/cvss/`
      : `${assetApiPath}/badges/cvss/`;

  return (
    <>
      {assetId && (
        <FormField
          control={form.control}
          name="sharesInformation"
          render={({ field }) => (
            <FormItem>
              <div data-tour="repo-settings-vuln-management">
                <ListItem
                  className={cn(
                    "!items-start",
                    field.value && "rounded-b-none",
                  )}
                  Description="Lets anyone without a DevGuard account fetch the SBOMs and VEX documents of this repository and embed its CVSS badge, for example your customers or other repositories that consume your VEX. The documents are always up to date."
                  Title="Enable public access to vulnerability data"
                  Button={
                    <FormControl>
                      <Switch
                        data-testid="enable-public-access-switch"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="mt-6"
                      />
                    </FormControl>
                  }
                />
                {field.value && (
                  <div className="space-y-6 rounded-b-lg border-1 border-t-0 bg-card p-6 text-sm animate-in fade-in slide-in-from-top-1">
                    {form.formState.dirtyFields?.sharesInformation && (
                      <Alert variant="default">
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          Save to make the URLs below public.
                        </AlertDescription>
                      </Alert>
                    )}
                    <div>
                      <p className="font-medium text-foreground">
                        Whole repository
                      </p>
                      <p className="text-muted-foreground">
                        Covers every branch, tag and artifact. Add it once as
                        VEX source to a repository that uses this one, instead
                        of one URL per release.
                      </p>
                      <InputWithButton
                        className="truncate text-foreground"
                        label="VEX (CSAF)"
                        copyable
                        copyToastDescription="The VEX (CSAF) URL has been copied to your clipboard."
                        nameKey="asset-csaf-url"
                        variant="onCard"
                        value={`${devguardApiUrl}/api/v1/public/${assetId}/csaf.json/`}
                      />
                    </div>
                    <div className="space-y-4">
                      <div>
                        <p className="font-medium text-foreground">
                          Single artifact
                        </p>
                        <p className="text-muted-foreground">
                          The documents of one artifact on one branch or tag,
                          e.g. to ship them with a release.
                        </p>
                      </div>
                      <RefArtifactSelector
                        refs={refs}
                        initialVersionSlug={defaultBranch?.slug}
                        artifacts={artifacts}
                        selectedVersionSlug={selectedVersionSlug}
                        selectedArtifact={selectedArtifact}
                        onSelectVersion={setSelectedVersionSlug}
                        onSelectArtifact={setSelectedArtifact}
                      />
                      {selectedArtifact &&
                        selectedVersion &&
                        !purlValidation.isValid && (
                          <Alert variant="default">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription>
                              {purlValidation.warning}
                            </AlertDescription>
                          </Alert>
                        )}
                      <CVSSBadgePreview
                        badgePreviewUrl={badgePreviewUrl}
                        publicBadgeUrl={publicBadgeUrl}
                        copyable
                      />
                      <div>
                        {artifactEndpoints.map((endpoint) => (
                          <InputWithButton
                            key={endpoint.nameKey}
                            className="truncate text-foreground"
                            label={endpoint.label}
                            copyable={!!basePath}
                            copyToastDescription={`The ${endpoint.label} URL has been copied to your clipboard.`}
                            nameKey={endpoint.nameKey}
                            variant="onCard"
                            value={
                              basePath ? `${basePath}/${endpoint.file}/` : ""
                            }
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {assetId && (
        <FormField
          control={form.control}
          name="recommendationConfidenceThreshold"
          render={({ field }) => (
            <FormItem>
              <ListItem
                className="!items-start"
                Title={
                  <span className="flex flex-row items-center gap-2">
                    Apply VEX rule recommendations automatically
                    <Badge variant="yellow">Experimental</Badge>
                  </span>
                }
                Description={
                  <div className="space-y-4">
                    <p>
                      Recommendations from VEX datasets, crowdsourced vexing,
                      uploaded VEX documents and upstream VEX URLs reaching this
                      confidence are turned into VEX rules of this repository
                      automatically. Recommendations without a confidence, like
                      the statements of most VEX documents, are always applied
                      while this is enabled. Disable it if you do not trust your
                      suppliers and want to accept every statement manually.
                    </p>

                    {field.value !== null && (
                      <>
                        <FormControl>
                          <Slider
                            min={0}
                            max={100}
                            step={0.05}
                            showBadge={true}
                            value={[+field.value.toPrecision(2) * 100]}
                            onValueChange={([value]) => field.onChange(value)}
                            className="mt-10"
                          />
                        </FormControl>
                        <FormDescription>
                          Minimum confidence: {Math.round(field.value * 100)}%
                        </FormDescription>
                      </>
                    )}
                  </div>
                }
                Button={
                  <FormControl>
                    <Switch
                      data-testid="auto-apply-recommendations-switch"
                      checked={field.value !== null}
                      // the backend default when turned on again
                      onCheckedChange={(enabled) =>
                        field.onChange(enabled ? 1 : null)
                      }
                    />
                  </FormControl>
                }
              />
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <EnableTicketRange form={form} assetId={assetId} />

      {handleUpdate && (
        <div className="mt-4 flex flex-row justify-end">
          <AsyncButton
            data-testid="save-vulnerability-management-settings-button"
            type="button"
            disabled={
              !!form.formState.errors.ticketRangeCelExpression ||
              (form.watch("enableTicketRange") &&
                !form.watch("ticketRangeCelExpression")?.trim()) ||
              !(
                form.formState.dirtyFields?.sharesInformation ||
                form.formState.dirtyFields?.recommendationConfidenceThreshold ||
                form.formState.dirtyFields?.enableTicketRange ||
                form.formState.dirtyFields?.ticketRangeCelExpression
              )
            }
            onClick={createUpdateHandler(
              form,
              [
                "sharesInformation",
                "recommendationConfidenceThreshold",
                "enableTicketRange",
                "ticketRangeCelExpression",
              ],
              handleUpdate,
            )}
          >
            Save
          </AsyncButton>
        </div>
      )}
    </>
  );
};
