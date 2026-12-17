// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import * as m from "motion/react-m";

import type { CargoPlan } from "./choreography";
import { box, polyline, type Vec } from "./iso";
import { CONTAINER, HANG } from "./layout";
import Lines from "./Lines";
import Solid from "./Solid";

const [LENGTH, WIDTH, HEIGHT] = CONTAINER;
const HALF_L = LENGTH / 2;
const HALF_W = WIDTH / 2;

const FACES = box([-HALF_L, -HALF_W, 0], CONTAINER);

const RIBS = [
  ...Array.from({ length: 7 }, (_, index) => {
    const x = -HALF_L + (LENGTH * (index + 1)) / 8;
    return polyline([x, HALF_W, 0.1], [x, HALF_W, HEIGHT - 0.1]);
  }),
  polyline([HALF_L, 0, 0.1], [HALF_L, 0, HEIGHT - 0.1]),
].join("");

const HOOK: Vec = [0, 0, HANG];
const SLINGS = [-HALF_L, HALF_L]
  .flatMap((x) =>
    [-HALF_W, HALF_W].map((y) => polyline([x * 0.85, y, HEIGHT], HOOK)),
  )
  .join("");

const BEAM = polyline(
  [-HALF_L, -HALF_W, HEIGHT],
  [-HALF_L, HALF_W, HEIGHT],
  [-HALF_L, HALF_W, 0],
);

export default function CargoContainer({ plan }: { plan: CargoPlan }) {
  return (
    <m.g variants={plan.body}>
      <Solid faces={FACES} />
      <Lines d={RIBS} className="stroke-foreground/10" />
      <m.g
        variants={plan.verdict}
        className={
          plan.cargo.finding
            ? "fill-destructive/15 stroke-destructive"
            : "fill-success/10 stroke-success/70"
        }
      >
        {Object.values(FACES).map((points) => (
          <polygon
            key={points}
            points={points}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        ))}
      </m.g>
      <m.g variants={plan.beam}>
        <Lines d={BEAM} className="stroke-primary" />
      </m.g>
      <m.g variants={plan.slings}>
        <Lines d={SLINGS} className="stroke-foreground/40" />
      </m.g>
    </m.g>
  );
}
