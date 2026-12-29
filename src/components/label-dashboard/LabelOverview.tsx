// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import ImpactSearch from "./ImpactSearch";
import LabelFilter from "./LabelFilter";
import LabelSetupSteps from "./LabelSetupSteps";
import LabelStatisticsSection from "./LabelStatisticsSection";
import OverviewEmptyState from "./OverviewEmptyState";
import TimeRangeTabs, { parseTimeRange } from "./TimeRangeTabs";
import AuthGuard from "@/components/AuthGuard";
import Section from "@/components/common/Section";
import Page from "@/components/Page";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUsedLabels } from "@/hooks/useLabelStatistics";
import useRouterQuery from "@/hooks/useRouterQuery";
import { isContactLabel } from "@/services/labelService";
import { useViewMode } from "@/hooks/useViewMode";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useState,
  type FunctionComponent,
} from "react";

const DEFAULT_LABEL = "default-branch";

interface Props {
  orgSlug: string;
  projectSlug?: string;
  assetSlug?: string;
  pageTitle: string;
  title: string;
}

const LabelOverview: FunctionComponent<Props> = ({
  orgSlug,
  projectSlug,
  assetSlug,
  pageTitle,
  title,
}) => {
  const searchParams = useSearchParams();
  const pushQuery = useRouterQuery();
  const selectedLabels = searchParams?.getAll("labels") ?? [];
  const selectedContact = searchParams?.get("contact") ?? null;
  const range = parseTimeRange(searchParams?.get("range"));
  const filterLabels = selectedContact
    ? [...selectedLabels, selectedContact]
    : selectedLabels;

  const [now] = useState(() => Date.now());
  const [mode, setMode, isModeLoaded] = useViewMode("devguard-org-view-mode");

  const { data: usedLabels, isLoading: isLabelsLoading } = useUsedLabels(
    orgSlug,
    projectSlug,
    assetSlug,
  );

  const allLabels = usedLabels ?? [];
  const labels = allLabels.filter((label) => !isContactLabel(label));
  const contacts = allLabels.filter(isContactLabel);
  const hasNoLabels = !isLabelsLoading && allLabels.length === 0;

  const hasFilter = selectedLabels.length > 0 || selectedContact !== null;
  const hasDefaultLabel = labels.some((label) => label.label === DEFAULT_LABEL);
  const applyDefaultLabel = useEffectEvent(() => {
    if (!hasFilter && hasDefaultLabel) {
      pushQuery({ labels: [DEFAULT_LABEL] });
    }
  });
  useEffect(() => {
    if (!isLabelsLoading) applyDefaultLabel();
  }, [isLabelsLoading]);

  let labelSettingsHref = `/${orgSlug}/settings/labels`;
  if (projectSlug) {
    labelSettingsHref = assetSlug
      ? `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/settings/labels`
      : `/${orgSlug}/projects/${projectSlug}/settings/labels`;
  }

  return (
    <Page title={pageTitle}>
      <Section
        forceVertical
        primaryHeadline
        className="mb-6"
        title={title}
        description="Security insights for all artifacts with the selected labels and contact."
      >
        {!hasNoLabels && (
          <div className="flex flex-wrap items-start justify-between gap-4">
            <LabelFilter
              labels={labels}
              contacts={contacts}
              value={selectedLabels}
              contact={selectedContact}
              onChange={(labels) => pushQuery({ labels })}
              onContactChange={(contact) => pushQuery({ contact })}
            />
            <div className="flex flex-wrap items-center gap-2">
              <TimeRangeTabs
                value={range}
                onChange={(range) => pushQuery({ range })}
              />
              <Tabs
                data-tour="risk-cvss-values"
                value={mode}
                onValueChange={(value) => setMode(value as "risk" | "cvss")}
              >
                <TabsList>
                  <TabsTrigger value="risk">Risk</TabsTrigger>
                  <TabsTrigger value="cvss">CVSS</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        )}
      </Section>
      <ImpactSearch
        orgSlug={orgSlug}
        projectSlug={projectSlug}
        assetSlug={assetSlug}
        labels={filterLabels}
        mode={mode}
      />
      {hasNoLabels ? (
        <OverviewEmptyState
          title="Label your artifacts"
          description="Track scan coverage, remediation and open risks per label."
        >
          <LabelSetupSteps />
          <AuthGuard require="admin">
            <Button asChild size="sm">
              <Link
                href={labelSettingsHref}
                className="!text-primary-foreground"
              >
                Set up labels
              </Link>
            </Button>
          </AuthGuard>
        </OverviewEmptyState>
      ) : filterLabels.length === 0 ? (
        <OverviewEmptyState
          title="Select labels or a contact via filter"
          description="The overview shows all artifacts which have every selected label and the selected contact."
        />
      ) : isModeLoaded ? (
        // the artifact table sorts by mode, rendering it earlier fetches the tree twice
        <LabelStatisticsSection
          orgSlug={orgSlug}
          projectSlug={projectSlug}
          assetSlug={assetSlug}
          labels={filterLabels}
          mode={mode}
          now={now}
          range={range}
        />
      ) : null}
    </Page>
  );
};

export default LabelOverview;
