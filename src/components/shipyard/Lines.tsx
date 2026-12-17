// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

export default function Lines({
  d,
  className = "stroke-foreground/25",
  dashed = false,
}: {
  d: string;
  className?: string;
  dashed?: boolean;
}) {
  return (
    <path
      d={d}
      fill="none"
      vectorEffect="non-scaling-stroke"
      strokeLinecap="round"
      strokeDasharray={dashed ? "3 4" : undefined}
      className={className}
    />
  );
}
