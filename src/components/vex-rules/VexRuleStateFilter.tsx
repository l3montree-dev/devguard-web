// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toVexRuleState, type VexRuleState } from "@/types/view/vexRules";
import type { FunctionComponent } from "react";

const states: { value: VexRuleState; label: string }[] = [
  { value: "enabled", label: "Enabled" },
  { value: "disabled", label: "Disabled" },
  { value: "all", label: "All" },
];

interface VexRuleStateFilterProps {
  value: VexRuleState;
  onChange: (value: VexRuleState) => void;
}

const VexRuleStateFilter: FunctionComponent<VexRuleStateFilterProps> = ({
  value,
  onChange,
}) => (
  <Tabs
    value={value}
    onValueChange={(state) => onChange(toVexRuleState(state))}
  >
    <TabsList className="h-10">
      {states.map((state) => (
        <TabsTrigger key={state.value} value={state.value} className="py-1">
          {state.label}
        </TabsTrigger>
      ))}
    </TabsList>
  </Tabs>
);

export default VexRuleStateFilter;
