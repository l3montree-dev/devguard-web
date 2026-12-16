// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { polyline, project, UNIT, type Vec } from "./iso";

export const CONTAINER: Vec = [2.6, 1.1, 1.15];
export const SLING = 0.8;

export const QUAY_TOP = 0.7;
export const DECK = 1.4;
export const CARRY = 3.6;

export const APRON_Y = -0.9;
export const BAYS = [4.6, 7.6, 10.6] as const;
export const ROWS = [2.3, 3.7] as const;

export const SHIP = {
  stern: 0,
  body: 12.8,
  bow: 16,
  far: 1,
  near: 5,
  bridge: { x: 0.5, length: 2, y: 1.6, width: 2.8, height: 3 },
} as const;

export const QUAY = { west: 1.5, east: 13.5, back: -5.2 } as const;

export const CRANE = {
  legX: 1.9,
  waterY: -2,
  landY: -4.6,
  portalZ: 6,
  boomZ: 6.6,
  boomBack: -5.6,
  boomTip: 5.4,
  apexY: -3.3,
  apexZ: 8.4,
  gauge: 0.55,
  trolleyZ: 6.15,
} as const;

export const HANG = CONTAINER[2] + SLING;
export const HOOK_PARK = CARRY + HANG;
export const HOOK_LOWEST = QUAY_TOP + HANG;

export const apron = (bay: number): Vec => [BAYS[bay], APRON_Y, QUAY_TOP];

export interface Cargo {
  name: string;
  version?: string;
  ecosystem: string;
  bay: number;
  row: number;
  finding?: string;
}

export const CARGO: Cargo[] = [
  { name: "express", ecosystem: "npm", bay: 0, row: 0 },
  {
    name: "log4j-core",
    version: "2.14.1",
    ecosystem: "maven",
    bay: 0,
    row: 1,
    finding: "CVE-2021-44228",
  },
  {
    name: "log4j-core",
    version: "2.17.1",
    ecosystem: "maven",
    bay: 0,
    row: 1,
  },
  { name: "requests", ecosystem: "pypi", bay: 1, row: 0 },
  { name: "serde", ecosystem: "cargo", bay: 1, row: 1 },
  { name: "gin", ecosystem: "go", bay: 2, row: 0 },
  { name: "alpine", ecosystem: "oci", bay: 2, row: 1 },
];

export const VIEW = (() => {
  const { bridge } = SHIP;
  const extent: Vec[] = [
    [SHIP.stern, SHIP.near, 0],
    [SHIP.body, SHIP.near, 0],
    [SHIP.bow, (SHIP.far + SHIP.near) / 2, 0],
    [bridge.x, bridge.y, DECK + bridge.height + 1.2],
    [BAYS[0], CRANE.apexY, CRANE.apexZ],
    [BAYS[0] - CRANE.gauge, CRANE.boomBack, CRANE.boomZ],
    [QUAY.east, QUAY.back, QUAY_TOP],
    [QUAY.east, 0, 0],
  ];
  const xs = extent.map((corner) => project(corner)[0]);
  const ys = extent.map((corner) => project(corner)[1]);
  const padX = UNIT;
  const padY = UNIT / 2;
  const x = Math.min(...xs) - padX;
  const y = Math.min(...ys) - padY;
  return {
    x,
    y,
    width: Math.max(...xs) + padX - x,
    height: Math.max(...ys) + padY - y,
  };
})();

export function overlayAt(corner: Vec) {
  const [x, y] = project(corner);
  return {
    left: `${(((x - VIEW.x) / VIEW.width) * 100).toFixed(2)}%`,
    top: `${(((y - VIEW.y) / VIEW.height) * 100).toFixed(2)}%`,
  };
}

export const slot = (x: number, y: number, z: number) => {
  const [length, width] = CONTAINER;
  return polyline(
    [x - length / 2, y - width / 2, z],
    [x + length / 2, y - width / 2, z],
    [x + length / 2, y + width / 2, z],
    [x - length / 2, y + width / 2, z],
    [x - length / 2, y - width / 2, z],
  );
};
