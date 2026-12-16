// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { BoxFaces } from "./iso";

export default function Solid({
  faces,
  top = "fill-secondary",
  stroke = "stroke-foreground/25",
}: {
  faces: BoxFaces;
  top?: string;
  stroke?: string;
}) {
  return (
    <g className={stroke} strokeLinejoin="round">
      <polygon
        points={faces.top}
        vectorEffect="non-scaling-stroke"
        className={top}
      />
      <polygon
        points={faces.front}
        vectorEffect="non-scaling-stroke"
        className="fill-card"
      />
      <polygon
        points={faces.side}
        vectorEffect="non-scaling-stroke"
        className="fill-background"
      />
    </g>
  );
}
