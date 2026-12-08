// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { hslStringToHex } from "@/components/themes/utils";
import type { CSSProperties } from "react";

type Rgb = [number, number, number];

const MIN_CONTRAST = 4.5;
const MID_LUMINANCE = 0.18;
const BACKGROUND_ALPHA = 0.15;
const LIGHT_SURFACE = "#f9fafb";
const DARK_SURFACE = "#1b2027";
const BLACK: Rgb = [0, 0, 0];
const WHITE: Rgb = [255, 255, 255];

export const HEX_COLOR = /^#[0-9a-f]{6}$/i;

const toRgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

const toHex = (rgb: Rgb) =>
  `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;

const mix = (from: Rgb, to: Rgb, amount: number) =>
  from.map((c, i) => c + (to[i] - c) * amount) as Rgb;

const luminance = (hex: string) => {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (a: string, b: string) => {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
};

export const readableTextColor = (color: string, background: string) => {
  const target = luminance(background) > MID_LUMINANCE ? BLACK : WHITE;
  for (let step = 0; step <= 20; step++) {
    const text = toHex(mix(toRgb(color), target, step / 20));
    if (contrastRatio(text, background) >= MIN_CONTRAST) return text;
  }
  return toHex(target);
};

const textOn = (color: string, surface: string) =>
  readableTextColor(
    color,
    toHex(mix(toRgb(surface), toRgb(color), BACKGROUND_ALPHA)),
  );

export const labelStyle = (color: string): CSSProperties => {
  const [r, g, b] = toRgb(color);
  return {
    backgroundColor: `rgb(${r} ${g} ${b} / ${BACKGROUND_ALPHA})`,
    color: `light-dark(${textOn(color, LIGHT_SURFACE)}, ${textOn(color, DARK_SURFACE)})`,
  };
};

export const randomLabelColor = () =>
  hslStringToHex(`${Math.random() * 360} 70% 50%`);
