// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import dynamic from "next/dynamic";

import { useMediaQuery } from "@/hooks/useMediaQuery";

import ErrorBoundary from "../common/ErrorBoundary";
import { VIEW } from "./layout";
import Surface from "./Surface";

const SCENE_ASPECT = { aspectRatio: `${VIEW.width} / ${VIEW.height}` };

const fallback = (
  <div className="relative w-full" style={SCENE_ASPECT}>
    <Surface />
  </div>
);

const ShipyardScene = dynamic(() => import("./ShipyardScene"), {
  ssr: false,
  loading: () => fallback,
});

export default function ShipyardPanel() {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  return (
    <div className="relative col-span-3 hidden items-center overflow-hidden border-l p-8 md:flex">
      {isDesktop ? (
        <ErrorBoundary fallback={fallback}>
          <ShipyardScene />
        </ErrorBoundary>
      ) : null}
    </div>
  );
}
