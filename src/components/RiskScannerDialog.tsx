// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import AutoHeight from "embla-carousel-auto-height";
import Fade from "embla-carousel-fade";

import { useAutosetup } from "@/hooks/useAutosetup";
import type { ArtifactDTO, AssetVersionDTO } from "@/types/dto";
import React, {
  type FunctionComponent,
  useCallback,
  useEffect,
  useState,
} from "react";
import { toast } from "@/lib/toast";
import { useUpdateOrganization } from "../context/OrganizationContext";
import { useActiveAsset } from "../hooks/useActiveAsset";
import { useActiveOrg } from "../hooks/useActiveOrg";
import { useActiveProject } from "../hooks/useActiveProject";
import useAccessToken from "../hooks/useAccessToken";
import useRepositoryConnection from "../hooks/useRepositoryConnection";
import { createArtifact } from "@/services/artifactService";
import { createAssetVersion } from "@/services/assetVersionService";
import AutomatedIntegrationSlide from "./guides/risk-scanner-carousel-slides/AutomatedIntegrationSlide";
import AutoSetupProgressSlide from "./guides/risk-scanner-carousel-slides/AutoSetupProgressSlide";
import ExternalEntityAutosetup from "./guides/risk-scanner-carousel-slides/ExternalEntityAutosetup";
import GithubTokenSlide from "./guides/risk-scanner-carousel-slides/GithubTokenSlide";
import GitLabIntegrationSlide from "./guides/risk-scanner-carousel-slides/GitLabIntegrationSlide";
import GitlabTokenSlide from "./guides/risk-scanner-carousel-slides/GitlabTokenSlide";
import IntegrationMethodSelectionSlide from "./guides/risk-scanner-carousel-slides/IntegrationMethodSelectionSlide";
import ManualIntegrationSlide from "./guides/risk-scanner-carousel-slides/ManualIntegrationSlide";
import ProviderSetupSlide from "./guides/risk-scanner-carousel-slides/RepositoryConnectionSlide";
import ScannerOptionsSelectionSlide from "./guides/risk-scanner-carousel-slides/ScannerOptionsSelectionSlide";
import ScannerSelectionSlide from "./guides/risk-scanner-carousel-slides/ScannerSelectionSlide";
import { SetupInformationSourceSlide } from "./guides/risk-scanner-carousel-slides/SetupInformationSourceSlide";
import { SetupMethodSelectionSlide } from "./guides/risk-scanner-carousel-slides/SetupMethodSelectionSlide";
import YamlGeneratorSlide from "./guides/risk-scanner-carousel-slides/YamlGeneratorSlide";
import SelectRepoSlide from "./guides/webhook-setup-carousel-slides/SelectRepoSlide";
import { Carousel, CarouselContent } from "./ui/carousel";
import type { CarouselApi } from "./ui/carousel";
import { Dialog, DialogContent } from "./ui/dialog";
import { DevGuardCliSlide } from "./guides/risk-scanner-carousel-slides/DevGuardCliSlide";

interface RiskScannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  apiUrl: string;
  frontendUrl: string;
  devguardCIComponentBase: string;
  assetVersion?: AssetVersionDTO;
  artifacts?: Array<ArtifactDTO>;
  devguardWebLatestScannerImage: string;
  initialSlide?: number;
  defaultCliTab?: "sca" | "sast";
  onboarding?: boolean;
}

// position of each slide in the carousel to make it easier to maintain, keep in sync when adding or removing slides
const SLIDE = {
  setupMethodSelection: 0,
  gitlabIntegration: 1,
  providerSetup: 2,
  selectRepo: 3,
  autosetupProgress: 4,
  scannerSelection: 5,
  scannerOptions: 6,
  githubToken: 7,
  gitlabToken: 8,
  yamlGenerator: 9,
  integrationMethodSelection: 10,
  automatedIntegration: 11,
  manualIntegration: 12,
  externalEntityAutosetup: 13,
  setupInformationSource: 14,
  devguardCli: 15,
} as const;

const RiskScannerDialog: FunctionComponent<RiskScannerDialogProps> = ({
  open,
  apiUrl,
  frontendUrl,
  devguardCIComponentBase,
  onOpenChange,
  assetVersion,
  artifacts,
  devguardWebLatestScannerImage,
  initialSlide,
  defaultCliTab,
  onboarding,
}) => {
  const [api, setApi] = React.useState<{
    reInit: () => void;
    scrollTo: (index: number) => void;
    updateLayout: () => void;
  }>({
    reInit: () => {},
    scrollTo: () => {},
    updateLayout: () => {},
  });

  const asset = useActiveAsset()!;

  const [selectedScanner, setSelectedScanner] = React.useState<
    "custom-setup" | "auto-setup" | "information-source" | undefined
  >();

  const [config, setConfig] = React.useState({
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

  // Manual integration state
  const [_variant, setVariant] = React.useState<"manual" | "auto">("auto");
  const updateOrg = useUpdateOrganization();

  const handleInformationSourceSetup = async (params: {
    branchOrTagName: string;
    isTag: boolean;
    artifactName: string;
    isDefault: boolean;
    informationSources: Array<{ url: string }>;
  }) => {
    const scope = {
      organization: decodeURIComponent(activeOrg.slug),
      projectSlug: activeProject.slug,
      assetSlug: asset!.slug,
    };

    // first create the asset version
    const assetVersionData = await createAssetVersion(scope, {
      name: params.branchOrTagName,
      tag: params.isTag,
      defaultBranch: params.isDefault,
    });

    // now create the artifact
    try {
      await createArtifact(
        { ...scope, assetVersionSlug: assetVersionData.slug },
        {
          artifactName: params.artifactName,
          informationSources: params.informationSources,
        },
      );
    } catch (error) {
      // the handler answers with external reference error dtos, so we can show
      // the user which urls were invalid and why
      const invalid = (error as { data?: unknown }).data;
      if (Array.isArray(invalid)) {
        const errorMessage = invalid
          .map((el) => `${el.url}: ${el.reason}`)
          .join(", ");
        toast.error(`Some information sources were invalid: ${errorMessage}`);
      } else {
        toast.error("Information source setup was not created successfully");
      }
      return;
    }

    onOpenChange(false);
    // hard navigation, refresh cached asset data
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(
      `/${activeOrg.slug}/projects/${activeProject.slug}/assets/${asset!.slug}/refs/${assetVersionData.slug}/dependency-risks/`,
    );
  };

  const activeOrg = useActiveOrg()!;
  const activeProject = useActiveProject()!;

  const accessToken = useAccessToken();
  const [timedOut, setTimedOut] = React.useState(false);

  const autosetup = useAutosetup(open, apiUrl, "full");

  const { repositories, selectedProvider, isLoadingRepositories } =
    useRepositoryConnection();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (autosetup.isLoading) {
        toast.error(
          "The auto-setup is taking longer than expected. Please try again later.",
        );
        setTimedOut(true);
      }
    }, 300000);

    return () => clearTimeout(timer);
  }, [autosetup.isLoading]);

  const isReallyLoading = autosetup.isLoading && !timedOut;

  useEffect(() => {
    api?.reInit();
    // do not depend on the selected scanner - selecting one starts the slide transition,
    // a reInit in the middle of it would cancel the animation
  }, [accessToken.accessToken, api, config]);

  // "other" is neither GitHub nor GitLab, and not synced from a GitLab instance
  const isOtherProvider = !asset.repositoryProvider && !asset.externalEntityId;

  const getStartIndex = () => {
    if (initialSlide !== undefined) {
      return initialSlide;
    }
    // only GitLab and synced assets can choose the auto setup, all others go straight to the scanner selection
    if (asset.repositoryProvider === "github" || isOtherProvider) {
      return SLIDE.scannerSelection;
    }

    return SLIDE.setupMethodSelection;
  };

  const getAutosetupSlideIndex = () => {
    if (asset.externalEntityProviderId) {
      return SLIDE.externalEntityAutosetup;
    }
    // skip the gitlab integration slide if we have integrations, otherwise show it
    return activeOrg.gitLabIntegrations.length > 0
      ? SLIDE.providerSetup
      : SLIDE.gitlabIntegration;
  };

  const [slideHistory, setSlideHistory] = useState<number[]>([getStartIndex()]);

  const [prevOpen, setPrevOpen] = useState(open);
  const [prevInitialSlide, setPrevInitialSlide] = useState(initialSlide);

  if (open !== prevOpen || initialSlide !== prevInitialSlide) {
    setPrevOpen(open);
    setPrevInitialSlide(initialSlide);
    if (open) setSlideHistory([getStartIndex()]);
  }

  const prevIndex =
    slideHistory[slideHistory.length - 2] ?? slideHistory[0] ?? 0;

  const setProxyApi = useCallback((emblaApi: CarouselApi) => {
    return setApi({
      reInit: emblaApi ? emblaApi.reInit : () => {},
      scrollTo: (index: number) => {
        emblaApi?.scrollTo(index);
        // if the current slide is not in the history, update the history
        setSlideHistory((prev) => {
          // check if the previous slide is already in the history
          if (prev.includes(index)) {
            return prev.slice(0, prev.lastIndexOf(index) + 1);
          }
          return [...prev, index];
        });
      },
      updateLayout: () => {
        if (!emblaApi) return;
        emblaApi.reInit({ startIndex: emblaApi.selectedScrollSnap() });
      },
    });
  }, []);

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent>
        <Carousel
          opts={{
            watchDrag: false,
            containScroll: false,
            startIndex: getStartIndex(),
          }}
          className="w-full"
          plugins={[AutoHeight(), Fade()]}
          setApi={setProxyApi}
        >
          <CarouselContent>
            <SetupMethodSelectionSlide
              api={api}
              asset={asset!}
              selectScannerSlideIndex={SLIDE.scannerSelection}
              setupInformationSourceSlideIndex={SLIDE.setupInformationSource}
              autosetupSlideIndex={getAutosetupSlideIndex()} // if we have integrations, present the user directly the provider setup slide. If no, present the gitlab integration slide and SKIP the provider setup slide
              selectedScanner={selectedScanner}
              setSelectedScanner={setSelectedScanner}
            />
            <GitLabIntegrationSlide
              org={activeOrg}
              updateOrg={(v) =>
                updateOrg((prev) => ({ ...prev, organization: v }))
              }
              api={api}
              selectRepoSlideIndex={SLIDE.selectRepo}
              prevIndex={prevIndex}
            />
            <ProviderSetupSlide
              selectedProvider={selectedProvider}
              api={api}
              selectRepoSlideIndex={SLIDE.selectRepo}
              providerIntegrationSlideIndex={SLIDE.gitlabIntegration}
              org={activeOrg}
              prevIndex={prevIndex}
              isLoadingRepositories={isLoadingRepositories}
            />
            <SelectRepoSlide
              api={api}
              repositoryName={asset.repositoryName}
              repositoryId={asset.repositoryId}
              repositories={repositories}
              afterSuccessfulConnectionSlideIndex={SLIDE.autosetupProgress}
              prevIndex={prevIndex}
            />
            <AutoSetupProgressSlide
              asset={asset!}
              handleAutosetup={autosetup.handleAutosetup}
              progress={autosetup.progress}
              Loader={autosetup.Loader}
              isReallyLoading={isReallyLoading}
              api={api}
              onClose={() => onOpenChange(false)}
              prevIndex={prevIndex}
            />
            <ScannerSelectionSlide
              api={api}
              informationSourceSlideIndex={SLIDE.setupInformationSource}
              devguardCliSlideIndex={SLIDE.devguardCli}
              devguardToolsSlideIndex={SLIDE.scannerOptions}
              customSetupSlideIndex={SLIDE.integrationMethodSelection}
              prevIndex={
                getStartIndex() === SLIDE.scannerSelection
                  ? undefined
                  : prevIndex
              }
              showCiIntegration={!isOtherProvider}
            />
            <ScannerOptionsSelectionSlide
              config={config}
              setConfig={setConfig}
              api={api}
              tokenSlideIndex={
                asset.repositoryProvider === "github"
                  ? SLIDE.githubToken
                  : SLIDE.gitlabToken
              }
              prevIndex={prevIndex}
              onboarding={onboarding}
            />
            <GithubTokenSlide
              pat={accessToken.accessToken?.privKey}
              api={api}
              apiUrl={apiUrl}
              orgSlug={activeOrg.slug}
              projectSlug={activeProject.slug}
              assetSlug={asset!.slug}
              config={config}
              yamlGeneratorSlideIndex={SLIDE.yamlGenerator}
              prevIndex={prevIndex}
            />
            <GitlabTokenSlide
              pat={accessToken.accessToken?.privKey}
              api={api}
              apiUrl={apiUrl}
              orgSlug={activeOrg.slug}
              yamlGeneratorSlideIndex={SLIDE.yamlGenerator}
              prevIndex={prevIndex}
              projectSlug={activeProject.slug}
              assetSlug={asset!.slug}
              config={config}
            />
            <YamlGeneratorSlide
              scannerImage={devguardWebLatestScannerImage}
              gitInstance={
                asset?.repositoryProvider === "github" ? "GitHub" : "Gitlab"
              }
              config={config}
              orgSlug={activeOrg.slug}
              projectSlug={activeProject.slug}
              assetSlug={asset!.slug}
              apiUrl={apiUrl}
              frontendUrl={frontendUrl}
              devguardCIComponentBase={devguardCIComponentBase}
              activeOrg={activeOrg}
              activeProject={activeProject}
              asset={asset || null}
              onClose={() => onOpenChange(false)}
              api={api}
              prevIndex={prevIndex}
            />
            <IntegrationMethodSelectionSlide
              setVariant={setVariant}
              api={api}
              cliSlideIndex={SLIDE.automatedIntegration}
              fileUploadSlideIndex={SLIDE.manualIntegration}
              prevIndex={prevIndex}
              onboarding={onboarding}
            />
            <AutomatedIntegrationSlide
              apiUrl={apiUrl}
              orgSlug={activeOrg.slug}
              projectSlug={activeProject.slug}
              assetSlug={asset!.slug}
              prevIndex={prevIndex}
              onClose={() => onOpenChange(false)}
              api={api}
            />
            <ManualIntegrationSlide
              prevIndex={prevIndex}
              onClose={() => onOpenChange(false)}
              api={api}
              assetVersion={assetVersion}
              artifacts={artifacts || []}
            />
            <ExternalEntityAutosetup
              handleAutosetup={autosetup.handleAutosetup}
              progress={autosetup.progress}
              Loader={autosetup.Loader}
              isReallyLoading={isReallyLoading}
              api={api}
              prevIndex={prevIndex}
              onClose={() => onOpenChange(false)}
            />
            <SetupInformationSourceSlide
              api={api}
              prevIndex={prevIndex}
              onInformationSourceSetup={handleInformationSourceSetup}
              onboarding={onboarding}
            />
            <DevGuardCliSlide
              onClose={() => onOpenChange(false)}
              api={api}
              prevIndex={prevIndex}
              scannerImage={devguardWebLatestScannerImage}
              defaultTab={defaultCliTab}
              onboarding={onboarding}
            />
          </CarouselContent>
        </Carousel>
      </DialogContent>
    </Dialog>
  );
};

export default RiskScannerDialog;
