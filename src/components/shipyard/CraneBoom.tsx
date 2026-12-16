// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import * as m from "motion/react-m";

import { cable, crane, trolley } from "./choreography";
import { box, polyline } from "./iso";
import { CRANE, HOOK_LOWEST } from "./layout";
import Lines from "./Lines";
import Solid from "./Solid";
import { STEEL } from "./tones";

const {
  waterY,
  landY,
  boomZ,
  boomBack,
  boomTip,
  apexY,
  apexZ,
  gauge,
  trolleyZ,
} = CRANE;

const BOOM = [
  ...[-gauge, gauge].map((x) =>
    polyline([x, boomBack, boomZ], [x, boomTip, boomZ]),
  ),
  ...[boomBack, landY, waterY, boomTip].map((y) =>
    polyline([-gauge, y, boomZ], [gauge, y, boomZ]),
  ),
  polyline([0, landY, boomZ], [0, apexY, apexZ], [0, waterY, boomZ]),
  polyline([0, apexY, apexZ], [0, boomTip - 1.2, boomZ]),
].join("");

const TROLLEY = box([-0.7, -0.45, trolleyZ], [1.4, 0.9, boomZ - trolleyZ]);
const CABLE = polyline([0, 0, trolleyZ], [0, 0, HOOK_LOWEST]);

export default function CraneBoom() {
  return (
    <m.g variants={crane}>
      <Lines d={BOOM} className={STEEL} />
      <m.g variants={trolley}>
        <m.path
          d={CABLE}
          variants={cable}
          fill="none"
          strokeWidth={0.8}
          className="stroke-foreground/50"
        />
        <Solid faces={TROLLEY} />
      </m.g>
    </m.g>
  );
}
