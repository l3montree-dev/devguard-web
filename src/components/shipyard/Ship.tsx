// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import * as m from "motion/react-m";

import { ship } from "./choreography";
import { box, polygon, polyline, type BoxFaces } from "./iso";
import { BAYS, DECK, ROWS, SHIP, slot } from "./layout";
import Lines from "./Lines";
import Solid from "./Solid";
import { SURFACE } from "./tones";

const { stern, body, bow, far, near, bridge } = SHIP;
const middle = (far + near) / 2;

const HULL: BoxFaces = {
  top: polygon(
    [stern, far, DECK],
    [body, far, DECK],
    [bow, middle, DECK],
    [body, near, DECK],
    [stern, near, DECK],
  ),
  front: polygon(
    [stern, near, 0],
    [body, near, 0],
    [body, near, DECK],
    [stern, near, DECK],
  ),
  side: polygon(
    [body, near, 0],
    [bow, middle, 0],
    [bow, middle, DECK],
    [body, near, DECK],
  ),
};

const STRIPE = polyline(
  [stern, near, 0.3],
  [body, near, 0.3],
  [bow, middle, 0.3],
);

const SLOTS = BAYS.flatMap((x) => ROWS.map((y) => slot(x, y, DECK))).join("");

const BRIDGE_TOP = DECK + bridge.height;
const BRIDGE_CENTER_X = bridge.x + bridge.length / 2;
const BRIDGE_CENTER_Y = bridge.y + bridge.width / 2;

const BRIDGE = box(
  [bridge.x, bridge.y, DECK],
  [bridge.length, bridge.width, bridge.height],
);
const WINGS = box(
  [bridge.x - 0.1, bridge.y - 0.3, BRIDGE_TOP],
  [bridge.length + 0.2, bridge.width + 0.6, 0.2],
);
const WINDOWS = polyline(
  [bridge.x + bridge.length, bridge.y + 0.25, BRIDGE_TOP - 0.45],
  [bridge.x + bridge.length, bridge.y + bridge.width - 0.25, BRIDGE_TOP - 0.45],
);
const MAST = polyline(
  [BRIDGE_CENTER_X, BRIDGE_CENTER_Y, BRIDGE_TOP + 0.2],
  [BRIDGE_CENTER_X, BRIDGE_CENTER_Y, BRIDGE_TOP + 1.2],
);

export default function Ship() {
  return (
    <m.g variants={ship}>
      <Solid faces={HULL} top={SURFACE.deck} />
      <Lines d={STRIPE} className="stroke-foreground/10" />
      <Lines d={SLOTS} className="stroke-foreground/20" dashed />
      <Solid faces={BRIDGE} />
      <Lines d={WINDOWS} className="stroke-foreground/30" dashed />
      <Solid faces={WINGS} />
      <Lines d={MAST} />
    </m.g>
  );
}
