// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

export type Vec = readonly [x: number, y: number, z: number];

export const UNIT = 16;
export const COS = Math.sqrt(3) / 2;

const round = (value: number) => Math.round(value * 100) / 100;

export function project([x, y, z]: Vec): [number, number] {
  return [round((x - y) * COS * UNIT), round(((x + y) / 2 - z) * UNIT)];
}

const format = (corner: Vec) =>
  project(corner)
    .map((value) => value.toFixed(1))
    .join(" ");

export const polygon = (...corners: Vec[]) => corners.map(format).join(" ");

export const polyline = (...corners: Vec[]) =>
  `M${corners.map(format).join("L")}`;

export interface BoxFaces {
  top: string;
  front: string;
  side: string;
}

export function box([x0, y0, z0]: Vec, [length, width, height]: Vec): BoxFaces {
  const x1 = x0 + length;
  const y1 = y0 + width;
  const z1 = z0 + height;
  return {
    top: polygon([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]),
    front: polygon([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]),
    side: polygon([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]),
  };
}
