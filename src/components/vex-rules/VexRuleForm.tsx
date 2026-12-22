// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import CelCodeBlock from "@/components/common/CelCodeBlock";
import PathChip from "@/components/common/PathChip";
import PathConnector from "@/components/common/PathConnector";
import Purl from "@/components/common/Purl";
import { classNames } from "@/utils/common";
import { ChevronDown } from "lucide-react";
import dynamic from "next/dynamic";
import { Fragment, useMemo } from "react";
import type { FunctionComponent } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { FieldDescription } from "../ui/field";
import { Input } from "../ui/input";
import { useVexRuleMatchCount } from "@/hooks/useVexRuleMatchCount";
import VexRuleMatchStatus from "./VexRuleMatchStatus";
import { analyzeVexRuleEffect, resolveCut } from "./vexRuleParser";
import type {
  VexRuleEffect,
  VexRuleEventType,
  VexRuleVulnContext,
} from "@/types/view/vexRules";

import type { AssetScope } from "@/services/vexRuleService";

const MarkdownEditor = dynamic(
  () => import("@/components/common/MarkdownEditor"),
  {
    ssr: false,
  },
);

interface VexRuleFormProps {
  scope: AssetScope;
  title: string;
  onTitleChange: (title: string) => void;
  celExpression: string;
  onCelExpressionChange: (celExpression: string) => void;
  justification: string;
  onJustificationChange: (justification: string) => void;
  // When present, the form previews the rule's effect on this specific vulnerability.
  currentVuln?: VexRuleVulnContext;
  // "full": title input + editable CEL expression (the expert flow).
  // "reduced": focuses the effect on the current vulnerability; the generated CEL
  // expression is collapsed and read-only (still copyable), the title is inherited.
  variant?: "full" | "reduced";
  // The action the rule would take if created now; sent to the test endpoint
  // so the match count reflects the right vulnerability scope (e.g. reopen
  // rules match against already-closed vulnerabilities).
  eventType?: VexRuleEventType;
}

const VexRuleForm: FunctionComponent<VexRuleFormProps> = ({
  scope,
  title,
  onTitleChange,
  celExpression,
  onCelExpressionChange,
  justification,
  onJustificationChange,
  currentVuln,
  variant = "full",
  eventType,
}) => {
  const isReduced = variant === "reduced";
  const matchScope = eventType === "reopened" ? "closed" : "open";
  const matchStatus = useVexRuleMatchCount(scope, celExpression, eventType);
  const { hasSyntaxError } = matchStatus;

  // What to render for this rule/vuln combination — the parser decides the kind
  // of effect and where (if anywhere) the rule severs the dependency path.
  const effect: VexRuleEffect = useMemo(
    () =>
      currentVuln && !hasSyntaxError
        ? analyzeVexRuleEffect(celExpression, currentVuln)
        : { type: "indeterminate", applies: null, cutIndex: -1 },
    [celExpression, currentVuln, hasSyntaxError],
  );

  // Everything from the cut node down is unreachable (rendered dismissed).
  const cutIndex = effect.cutIndex;
  const cut = currentVuln ? resolveCut(currentVuln, cutIndex) : null;
  const attributeLabel = effect.matchedOn ? (
    effect.matchedOn.field === "cveId" ? (
      effect.matchedOn.value
    ) : (
      <Purl
        purl={effect.matchedOn.value}
        variant="compact"
        showQualifiers={false}
        className="inline-flex align-middle"
      />
    )
  ) : (
    ""
  );

  return (
    <div className="flex flex-col gap-4">
      <div>
        {/* The reduced variant inherits a generated title, but a rule cannot be
            created without one — so the field appears if that title is empty. */}
        {(!isReduced || title.trim() === "") && (
          <div className="mb-6">
            <label className="mb-2 block text-sm font-semibold">Title</label>
            <Input
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
            />
          </div>
        )}

        {currentVuln && (
          <div className={isReduced ? "" : "mt-2"}>
            <span className="text-sm font-semibold">
              Effect on the current vulnerability
            </span>
            <div
              className={classNames(
                "rounded-lg border p-3 mt-2",
                isReduced ? "border-border bg-card" : "bg-muted/30",
              )}
            >
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <PathChip label={currentVuln.rootName} />
                {currentVuln.vulnerabilityPath.map((purl, i) => (
                  <Fragment key={purl + i}>
                    <PathConnector
                      cut={i === cutIndex}
                      dimmed={cutIndex >= 0 && i > cutIndex}
                      title={
                        i === cutIndex && cut
                          ? cutIndex === 0
                            ? `No artifact of ${cut.parent} calls the vulnerable function of ${cut.child}`
                            : `${cut.parent} does not call the vulnerable function of ${cut.child}`
                          : undefined
                      }
                    />
                    <PathChip
                      label={purl}
                      vulnerable={
                        i === currentVuln.vulnerabilityPath.length - 1
                      }
                      dismissed={cutIndex >= 0 && i >= cutIndex}
                    />
                  </Fragment>
                ))}
              </div>
              {effect.type === "pathCut" && cut ? (
                <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground ml-0.5">
                  {cutIndex === 0 ? (
                    <span>
                      No artifact of{" "}
                      <span className="font-medium text-foreground">
                        {cut.parent}
                      </span>{" "}
                      calls the vulnerable function of{" "}
                      <span className="font-medium text-foreground">
                        {cut.child}
                      </span>
                      .
                    </span>
                  ) : (
                    <span>
                      <span className="font-medium text-foreground">
                        {cut.parent}
                      </span>{" "}
                      does not call the vulnerable function of{" "}
                      <span className="font-medium text-foreground">
                        {cut.child}
                      </span>
                      .
                    </span>
                  )}
                </p>
              ) : effect.type === "pathIntact" ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  This rule leaves the path intact — it doesn&apos;t apply to
                  this vulnerability.
                </p>
              ) : effect.type === "attributeMatch" ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  This rule dismisses the vulnerability on every path, because
                  it matches {attributeLabel}.
                </p>
              ) : effect.type === "attributeMiss" ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  This rule matches {attributeLabel} — not this vulnerability.
                </p>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">
                  This expression can&apos;t be previewed for a single
                  vulnerability — rely on the ref-wide match count below.
                </p>
              )}
            </div>
          </div>
        )}

        <div className={currentVuln ? "mt-6" : ""}>
          <label className="block text-sm font-semibold">Justification</label>
          <FieldDescription className="mb-2">
            Explain why this rule is safe to apply. It is published in the VEX
            statement for every vulnerability this rule matches.
          </FieldDescription>
          <MarkdownEditor
            placeholder="e.g. The vulnerable function is never called, because…"
            value={justification}
            setValue={(value) => onJustificationChange(value ?? "")}
            maxLength={4000}
          />
        </div>

        {isReduced ? (
          <div className="mt-6">
            <Collapsible>
              <CollapsibleTrigger className="group flex w-full cursor-pointer flex-row items-center justify-between text-sm font-semibold">
                Matching rule (CEL expression)
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2">
                <CelCodeBlock
                  value={celExpression}
                  onChange={onCelExpressionChange}
                />
              </CollapsibleContent>
            </Collapsible>
            <VexRuleMatchStatus
              status={matchStatus}
              scope={matchScope}
              className="mt-1.5"
            />
          </div>
        ) : (
          <div className="mt-6">
            <label className="mb-2 block text-sm font-semibold">
              CEL expression
            </label>
            <CelCodeBlock
              value={celExpression}
              onChange={onCelExpressionChange}
              height={140}
              placeholder={`// Examples:\n// vuln.cveId == "CVE-2021-1234"\n// matchesPurl(vuln.componentPurl, "pkg:npm/undici@6.26.*")\n// vuln.cve.cvss < 4.0\n// ROOT is a special token matching all artifacts in a repo\n// matchesPattern(vuln, ["*", "pkg:npm/foo@1.0.0", "pkg:npm/lodash@4.17.21"])`}
            />
            <VexRuleMatchStatus
              status={matchStatus}
              scope={matchScope}
              className="mt-1.5"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default VexRuleForm;
export { type VexRuleFormProps };
