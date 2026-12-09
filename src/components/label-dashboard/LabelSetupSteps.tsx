// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { FunctionComponent } from "react";

const STEPS = [
  {
    title: "Create labels",
    detail: "on organization, group or repository level",
  },
  {
    title: "Assign them to artifacts",
    detail: "of your branches and tags",
  },
];

const LabelSetupSteps: FunctionComponent = () => (
  <ol className="flex flex-col gap-2 text-left py-2">
    {STEPS.map((step, index) => (
      <li key={step.title} className="flex items-center gap-3 text-sm">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-card text-xs font-medium text-muted-foreground">
          {index + 1}
        </span>
        <span className="text-muted-foreground">
          <span className="font-medium text-foreground">{step.title}</span>{" "}
          {step.detail}
        </span>
      </li>
    ))}
  </ol>
);

export default LabelSetupSteps;
