// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import CelCodeBlock from "@/components/common/CelCodeBlock";
import { Button } from "@/components/ui/button";
import Section from "@/components/common/Section";
import { FlaskConical } from "lucide-react";
import { useState, type FunctionComponent } from "react";
import VexRuleMatchStatus from "./VexRuleMatchStatus";
import { useVexRuleMatchCount } from "@/hooks/useVexRuleMatchCount";
import type { AssetScope } from "@/services/vexRuleService";

// The shapes rules are usually written in.
const EXAMPLES: Array<{ label: string; expression: string }> = [
  {
    label: "By advisory",
    expression: 'vuln.cveId == "CVE-2021-1234"',
  },
  {
    label: "By component",
    expression: 'vuln.componentPurl == "pkg:npm/lodash@5.3.2"',
  },
  {
    label: "By version range",
    expression: 'matchesPurl(vuln.componentPurl, "pkg:npm/undici@>=6.0.0")',
  },
  {
    label: "By dependency path",
    expression:
      'vuln.cveId == "CVE-2021-1234" && matchesPattern(vuln, ["*", "pkg:npm/lodash@4.17.21"])',
  },
  {
    label: "By severity",
    expression: "vuln.cve.cvss < 4.0",
  },
  {
    label: "By weakness",
    expression: '"CWE-79" in vuln.cve.cwes',
  },
];

interface CelPlaygroundProps {
  scope: AssetScope;
  // Hands the current expression over to rule creation.
  onCreateRule: (celExpression: string) => void;
}

/** A scratchpad: write an expression, see what it matches, turn it into a rule. */
const CelPlayground: FunctionComponent<CelPlaygroundProps> = ({
  scope,
  onCreateRule,
}) => {
  const [celExpression, setCelExpression] = useState("");
  const status = useVexRuleMatchCount(scope, celExpression);

  const canCreate =
    celExpression.trim() !== "" &&
    !status.hasSyntaxError &&
    !status.testingError;

  return (
    <Section
      forceVertical
      className="mb-6"
      title="Expression playground"
      Icon={<FlaskConical className="h-4 w-4 text-muted-foreground" />}
      description={
        <>
          Try a CEL expression against this repository&apos;s vulnerabilities
          before you commit to a rule. The variable <code>vuln</code> (with
          fields such as <code>cveId</code>, <code>componentPurl</code> and{" "}
          <code>vulnerabilityPath</code>) and the helper{" "}
          <code>matchesPattern(vuln, pattern)</code> are available.
        </>
      }
    >
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Start from an example</span>
        <div className="flex flex-row flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <Button
              key={example.label}
              type="button"
              variant={
                celExpression === example.expression ? "secondary" : "outline"
              }
              size="sm"
              className="h-7 text-xs"
              onClick={() => setCelExpression(example.expression)}
            >
              {example.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <CelCodeBlock
          value={celExpression}
          onChange={setCelExpression}
          height={80}
          placeholder={`// pick an example above, or write your own\n// vuln.cveId == "CVE-2021-1234"`}
        />
        <div className="flex flex-row items-center justify-between gap-4">
          <VexRuleMatchStatus scope="open" status={status} />
          <Button
            size="sm"
            className="ml-auto"
            disabled={!canCreate}
            onClick={() => onCreateRule(celExpression)}
          >
            Create a VEX rule
          </Button>
        </div>
      </div>
    </Section>
  );
};

export default CelPlayground;
