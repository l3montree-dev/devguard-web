// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { box, polyline } from "./iso";
import { APRON_Y, BAYS, CRANE, QUAY, QUAY_TOP, slot } from "./layout";
import Lines from "./Lines";
import Solid from "./Solid";
import { SURFACE } from "./tones";

const SLAB = box(
  [QUAY.west, QUAY.back, 0],
  [QUAY.east - QUAY.west, -QUAY.back, QUAY_TOP],
);

const RAILS = [CRANE.waterY, CRANE.landY]
  .map((y) => polyline([QUAY.west, y, QUAY_TOP], [QUAY.east, y, QUAY_TOP]))
  .join("");

const APRON = BAYS.map((x) => slot(x, APRON_Y, QUAY_TOP)).join("");

export default function Quay() {
  return (
    <g>
      <Solid faces={SLAB} top={SURFACE.quay} stroke="stroke-foreground/20" />
      <Lines d={RAILS} className="stroke-foreground/10" />
      <Lines d={APRON} className="stroke-foreground/20" dashed />
    </g>
  );
}
