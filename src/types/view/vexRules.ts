// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { checkCelSyntax } from "@/components/common/celLinter";
import type { components } from "@/types/api/generated";
import type { ExternalReference } from "@/types/dto";
import type { MechanicalJustificationType } from "@/types/view/vuln";

type S = components["schemas"];

export interface VexRuleVulnContext {
  cveID: string | null;
  // Shown in the dialog's CVE info menu.
  cveDescription?: string;
  componentPurl: string;
  // Ordered purls from the direct dependency down to the vulnerable component.
  vulnerabilityPath: string[];
  // Application / asset name rendered as the first (root) node.
  rootName: string;
}

export type VexRuleEffectType =
  | "pathCut"
  | "pathIntact"
  | "attributeMatch"
  | "attributeMiss"
  | "indeterminate";

export interface VexRuleEffect {
  type: VexRuleEffectType;
  // Whether the rule applies to this vulnerability; null when indeterminate.
  applies: boolean | null;
  // Index into `vulnerabilityPath` of the first node the rule dismisses. The cut
  // sits on the edge entering that node; -1 when the rule cuts nothing.
  cutIndex: number;
  // Which attribute an `attributeMatch` / `attributeMiss` was decided on.
  matchedOn?: { field: "cveId" | "componentPurl"; value: string };
}

export type VexSourceType = "cyclonedx" | "csaf" | "openvex";

export const isVexSourceType = (type: string): type is VexSourceType =>
  type === "cyclonedx" || type === "csaf" || type === "openvex";

export type VexSource = ExternalReference & { type: VexSourceType };

export type VexRuleState = "enabled" | "disabled" | "all";

export const toVexRuleState = (
  value: string | null | undefined,
): VexRuleState =>
  value === "disabled" || value === "all" ? value : "enabled";

export interface VexRuleMatchCount {
  // Syntax error of the current expression, or null when it parses.
  syntaxError?: ReturnType<typeof checkCelSyntax>;
  hasSyntaxError?: boolean;
  // A request is in flight for the current expression.
  isTesting?: boolean;
  // The /test call failed (network, or the backend rejected the expression).
  testingError?: string | null;
  // How many vulnerabilities of this asset the expression matches; null while
  // unknown (empty, invalid or not yet tested).
  matchCount: number | null;
}

export type EditableRule = Pick<
  CreateVexRuleRequest,
  "title" | "celExpression" | "justification"
>;

export type VexRulePrefill = {
  celExpression: string;
  title?: string;
  justification?: string;
  mechanicalJustification?: MechanicalJustificationType;
};

// The DTO types eventType as the full VulnEventType union; a VEX rule can only
// ever carry one of these. "comment" comes from synced VEX statements with the
// status "affected" and leaves the state of the vulnerability as it is.
export type VexRuleEventType =
  "accepted" | "falsePositive" | "reopened" | "comment";

export type VexRule = Omit<S["dtos.VEXRule"], "eventType"> & {
  eventType: VexRuleEventType;
};

// mechanicalJustification is optional in practice: the Go struct has no
// validate:"required" on it.
export type CreateVexRuleRequest = Omit<
  S["dtos.CreateVEXRuleRequest"],
  "eventType" | "mechanicalJustification"
> & {
  eventType: VexRuleEventType;
  mechanicalJustification?: S["dtos.MechanicalJustificationType"];
};

// A rule of a dataset (an upstream source or crowdsourced vexing) matching a
// vulnerability of this asset. Not a rule of this asset yet - it becomes one
// once accepted, or automatically once its confidence reaches the asset's
// recommendationConfidenceThreshold.
export type VexRuleRecommendation = Omit<
  S["dtos.VexRuleRecommendation"],
  "eventType" | "assetSlug" | "projectSlug" | "id"
> & {
  eventType: VexRuleEventType;
  // missing on session recommendations: they are no stored recommendations and
  // can only be turned into a rule through the create dialog
  id?: string;
  // set only when the recommendation came from an asset the user can already
  // reach, so the frontend can link to it
  assetSlug?: string;
  projectSlug?: string;
};

export type VexDataset = S["dtos.VEXDataset"];

export type VexRuleSource = S["dtos.VEXRuleSource"];

export type DatasetVexRule = Omit<
  S["dtos.DatasetVEXRule"],
  "eventType" | "confidence"
> & {
  eventType: VexRuleEventType;
  // missing when the dataset is authoritative about the rule
  confidence?: number | null;
};
