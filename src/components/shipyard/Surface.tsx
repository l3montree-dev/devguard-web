// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { CSSProperties } from "react";

import { COS } from "./iso";

const FLOOR: CSSProperties = {
  transform: `matrix(${COS}, 0.5, ${-COS}, 0.5, 0, 0)`,
};

const SLATE = "#274267";
const BLUE = "#3061d8";

const svgUrl = (svg: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

const LOBES = [
  { cx: 104, cy: 112, rx: 82, ry: 54, color: SLATE, alpha: 0.4 },
  { cx: 66, cy: 80, rx: 48, ry: 40, color: BLUE, alpha: 0.12 },
  { cx: 146, cy: 140, rx: 38, ry: 28, color: SLATE, alpha: 0.28 },
];

function lobesImage(strength: number) {
  const gradients = LOBES.map(
    (lobe, index) =>
      `<radialGradient id='g${index}'>` +
      `<stop offset='0' stop-color='${lobe.color}' stop-opacity='${Math.min(1, lobe.alpha * strength)}'/>` +
      `<stop offset='0.6' stop-color='${lobe.color}' stop-opacity='${Math.min(1, lobe.alpha * strength * 0.7)}'/>` +
      `<stop offset='1' stop-color='${lobe.color}' stop-opacity='0'/>` +
      `</radialGradient>`,
  ).join("");
  const shapes = LOBES.map(
    (lobe, index) =>
      `<ellipse cx='${lobe.cx}' cy='${lobe.cy}' rx='${lobe.rx}' ry='${lobe.ry}' fill='url(#g${index})'/>`,
  ).join("");
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'>` +
    `<defs>${gradients}` +
    `<filter id='w' x='-30%' y='-30%' width='160%' height='160%'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='0.02' numOctaves='2' seed='11' result='n'/>` +
    `<feDisplacementMap in='SourceGraphic' in2='n' scale='38' xChannelSelector='R' yChannelSelector='G'/>` +
    `<feGaussianBlur stdDeviation='4'/>` +
    `</filter></defs>` +
    `<g filter='url(#w)'>${shapes}</g></svg>`;
  return svgUrl(svg);
}

const NOISE = svgUrl(
  `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'>` +
    `<filter id='n'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/>` +
    `<feColorMatrix values='1.8 0 0 0 -0.4 1.8 0 0 0 -0.4 1.8 0 0 0 -0.4 0 0 0 0 1'/>` +
    `</filter>` +
    `<rect width='100%' height='100%' filter='url(#n)'/></svg>`,
);

const SHAPE = lobesImage(2.5);

const GLOW: CSSProperties = {
  backgroundImage: lobesImage(1),
  backgroundSize: "100% 100%",
};

const GRAIN: CSSProperties = {
  backgroundImage: NOISE,
  maskImage: SHAPE,
  WebkitMaskImage: SHAPE,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
};

export default function Surface() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <div
        className="relative aspect-square w-[118%] shrink-0 translate-y-[6%] will-change-transform"
        style={FLOOR}
      >
        <div className="absolute inset-0" style={GLOW} />
        <div className="absolute inset-0 opacity-20" style={GRAIN} />
      </div>
    </div>
  );
}
