// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import * as m from "motion/react-m";

import { crane } from "./choreography";
import { polyline } from "./iso";
import { CRANE, QUAY_TOP } from "./layout";
import Lines from "./Lines";
import { STEEL } from "./tones";

const { legX, waterY, landY, portalZ } = CRANE;

const FRAME = [
  ...[-legX, legX].flatMap((x) =>
    [landY, waterY].map((y) => polyline([x, y, QUAY_TOP], [x, y, portalZ])),
  ),
  polyline(
    [-legX, landY, portalZ],
    [legX, landY, portalZ],
    [legX, waterY, portalZ],
    [-legX, waterY, portalZ],
    [-legX, landY, portalZ],
  ),
].join("");

export default function CraneLegs() {
  return (
    <m.g variants={crane}>
      <Lines d={FRAME} className={STEEL} />
    </m.g>
  );
}
