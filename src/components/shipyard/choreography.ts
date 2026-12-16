// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { CSSProperties } from "react";
import type { Easing, Variants } from "motion/react";

import { project, type Vec } from "./iso";
import {
  apron,
  APRON_Y,
  BAYS,
  CARGO,
  CARRY,
  CONTAINER,
  CRANE,
  DECK,
  HANG,
  HOOK_LOWEST,
  HOOK_PARK,
  overlayAt,
  QUAY_TOP,
  ROWS,
  type Cargo,
} from "./layout";
import { loopVariants, Track } from "./timeline";

const SETTLE: Easing = [0.22, 1, 0.36, 1];
const SET_DOWN: Easing = [0.25, 0.9, 0.35, 1];
const SAIL_AWAY: Easing = [0.5, 0, 0.75, 0.25];

const SAIL = 24;
const [LENGTH, WIDTH] = CONTAINER;

const translate = (position: Track<Vec>) => ({
  x: position.map((corner) => project(corner)[0]),
  y: position.map((corner) => project(corner)[1]),
});

function move(
  track: Track<Vec>,
  start: number,
  end: number,
  { x, y, z }: { x?: number; y?: number; z?: number },
  ease?: Easing,
) {
  const [currentX, currentY, currentZ] = track.value;
  track.to(start, end, [x ?? currentX, y ?? currentY, z ?? currentZ], ease);
}

interface CargoTracks {
  cargo: Cargo;
  position: Track<Vec>;
  opacity: Track;
  slings: Track;
  beam: Track;
  sweep: Track;
  verdict: Track;
  tag: Track;
  row: Track;
}

function snapBack(
  { cargo, position, verdict, sweep }: CargoTracks,
  at: number,
) {
  position.to(at + 0.05, at + 0.1, apron(cargo.bay), "linear");
  verdict.to(at + 0.05, at + 0.1, 0, "linear");
  sweep.to(at + 0.05, at + 0.1, 0, "linear");
}

function script() {
  const craneX = new Track<number>(BAYS[0]);
  const trolleyY = new Track(APRON_Y);
  const hookZ = new Track(HOOK_PARK);
  const shipX = new Track(-SAIL);
  const shipOpacity = new Track(0);
  const sealed = new Track(0);

  shipX.to(0, 2.4, 0, SETTLE);
  shipOpacity.to(0, 0.9, 1, "easeOut");

  const loads: CargoTracks[] = [];
  let spawn = 1.9;
  let pick = 2.6;
  let landedLast = 0;

  CARGO.forEach((cargo, index) => {
    const load: CargoTracks = {
      cargo,
      position: new Track<Vec>(apron(cargo.bay)),
      opacity: new Track(0),
      slings: new Track(0),
      beam: new Track(0),
      sweep: new Track(0),
      verdict: new Track(0),
      tag: new Track(0),
      row: new Track(0),
    };
    const { position, opacity, slings, beam, sweep, verdict, tag, row } = load;
    loads.push(load);

    opacity.to(spawn, spawn + 0.5, 1, "easeOut");

    const attached = pick + 0.45;
    hookZ.to(pick, attached, QUAY_TOP + HANG);
    slings.to(attached - 0.05, attached + 0.15, 1, "easeOut");
    const lifted = attached + 0.8;
    move(position, attached + 0.1, lifted, { z: CARRY });
    hookZ.to(attached + 0.1, lifted, CARRY + HANG);

    const scanned = lifted + 0.75;
    beam.to(lifted + 0.05, lifted + 0.15, 1, "easeOut");
    sweep.to(lifted + 0.15, scanned, 1);
    beam.to(scanned, scanned + 0.15, 0, "easeOut");
    verdict.to(scanned - 0.1, scanned + 0.2, 1, "easeOut");
    tag.to(lifted + 0.35, lifted + 0.55, 1, "easeOut");

    if (cargo.finding) {
      row.to(scanned, scanned + 0.2, 1, "easeOut");
      tag.to(scanned + 1.6, scanned + 1.8, 0, "easeOut");
      const setDown = scanned + 2.5;
      move(position, scanned + 1.8, setDown, { z: QUAY_TOP }, SET_DOWN);
      hookZ.to(scanned + 1.8, setDown, QUAY_TOP + HANG, SET_DOWN);
      slings.to(setDown, setDown + 0.15, 0, "easeOut");
      hookZ.to(setDown + 0.1, setDown + 0.6, HOOK_PARK);
      const gone = setDown + 0.8;
      move(
        position,
        setDown + 0.2,
        gone,
        { x: BAYS[cargo.bay] - 1.4 },
        "easeIn",
      );
      opacity.to(setDown + 0.2, gone, 0, "easeIn");
      row.to(gone - 0.2, gone, 0, "easeOut");
      snapBack(load, gone);
      spawn = gone - 0.1;
      pick = gone + 0.6;
      return;
    }

    tag.to(scanned + 0.35, scanned + 0.5, 0, "easeOut");

    const over = scanned + 1.3;
    move(position, scanned + 0.45, over, { y: ROWS[cargo.row] });
    trolleyY.to(scanned + 0.45, over, ROWS[cargo.row]);
    const landed = over + 0.75;
    move(position, over, landed, { z: DECK }, SET_DOWN);
    hookZ.to(over, landed, DECK + HANG, SET_DOWN);
    slings.to(landed, landed + 0.15, 0, "easeOut");
    hookZ.to(landed + 0.1, landed + 0.6, HOOK_PARK);
    row.to(landed, landed + 0.25, 1, "easeOut");

    const back = landed + 0.85;
    trolleyY.to(landed + 0.1, back, APRON_Y);
    const next = CARGO[index + 1];
    if (next && next.bay !== cargo.bay) {
      craneX.to(landed + 0.1, back, BAYS[next.bay]);
    }
    spawn = landed + 0.1;
    pick = back + 0.05;
    landedLast = landed;
  });

  craneX.to(landedLast + 0.9, landedLast + 2.3, BAYS[0]);
  sealed.to(landedLast + 0.4, landedLast + 0.8, 1, "easeOut");

  const rest = landedLast + 2.5;
  const sailStart = rest + 0.6;
  const sailEnd = sailStart + 3.4;
  const fade = sailEnd - 1.4;
  const reset = sailEnd - 0.6;

  shipX.to(sailStart, sailEnd, SAIL, SAIL_AWAY);
  shipOpacity.to(fade, sailEnd, 0, "easeIn");
  shipX.to(sailEnd + 0.05, sailEnd + 0.1, -SAIL, "linear");
  sealed.to(reset, reset + 0.4, 0, "easeOut");

  for (const load of loads) {
    if (load.cargo.finding) continue;
    const x = BAYS[load.cargo.bay] + SAIL;
    move(load.position, sailStart, sailEnd, { x }, SAIL_AWAY);
    load.opacity.to(fade, sailEnd, 0, "easeIn");
    load.row.to(reset, reset + 0.4, 0, "easeOut");
    snapBack(load, sailEnd);
  }

  return {
    cycle: sailEnd + 0.3,
    rest,
    craneX,
    trolleyY,
    hookZ,
    shipX,
    shipOpacity,
    sealed,
    loads,
  };
}

export const TRACKS = script();
const { cycle, rest } = TRACKS;

const variants = (channels: Record<string, Track>) =>
  loopVariants(channels, cycle, rest);

export const ship: Variants = variants({
  ...translate(TRACKS.shipX.map((x): Vec => [x, 0, 0])),
  opacity: TRACKS.shipOpacity,
});

export const crane: Variants = variants(
  translate(TRACKS.craneX.map((x): Vec => [x, 0, 0])),
);

export const trolley: Variants = variants(
  translate(TRACKS.trolleyY.map((y): Vec => [0, y, 0])),
);

export const cable: Variants = variants({
  pathLength: TRACKS.hookZ.map(
    (z) => (CRANE.trolleyZ - z) / (CRANE.trolleyZ - HOOK_LOWEST),
  ),
});

export const seal: Variants = variants({ opacity: TRACKS.sealed });
export const scanning: Variants = variants({
  opacity: TRACKS.sealed.map((value) => 1 - value),
});

export interface CargoPlan {
  cargo: Cargo;
  tagStyle: CSSProperties;
  body: Variants;
  slings: Variants;
  beam: Variants;
  verdict: Variants;
  tag: Variants;
  row: Variants;
}

export const plans: CargoPlan[] = TRACKS.loads.map((load) => ({
  cargo: load.cargo,
  tagStyle: overlayAt([BAYS[load.cargo.bay], APRON_Y + WIDTH / 2, CARRY]),
  body: variants({ ...translate(load.position), opacity: load.opacity }),
  slings: variants({ opacity: load.slings }),
  beam: variants({
    ...translate(load.sweep.map((progress): Vec => [progress * LENGTH, 0, 0])),
    opacity: load.beam,
  }),
  verdict: variants({ opacity: load.verdict }),
  tag: variants({ opacity: load.tag }),
  row: variants({ opacity: load.row }),
}));
