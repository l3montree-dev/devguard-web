// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { domAnimation, LazyMotion } from "motion/react";
import * as m from "motion/react-m";

import { useAnimationLoop } from "@/hooks/useAnimationLoop";

import CargoContainer from "./CargoContainer";
import { plans } from "./choreography";
import CraneBoom from "./CraneBoom";
import CraneLegs from "./CraneLegs";
import { VIEW } from "./layout";
import Manifest from "./Manifest";
import Quay from "./Quay";
import ScanTag from "./ScanTag";
import Ship from "./Ship";
import Surface from "./Surface";

const VIEW_BOX = `${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`;

export default function ShipyardScene() {
  const { ref, state } = useAnimationLoop<HTMLDivElement>();

  return (
    <LazyMotion features={domAnimation} strict>
      <m.div
        ref={ref}
        initial="idle"
        animate={state}
        className="relative w-full select-none"
      >
        <div className="relative">
          <Surface />
          <svg
            viewBox={VIEW_BOX}
            role="img"
            aria-label="A crane loads software dependencies onto a ship. DevGuard scans each one on the way aboard, blocks a log4j-core version affected by Log4Shell until it is replaced with a fixed one, and records every component in an SBOM before the signed release sails."
            className="relative block h-auto w-full"
          >
            <Quay />
            <CraneLegs />
            <Ship />
            {plans.map((plan, index) => (
              <CargoContainer key={index} plan={plan} />
            ))}
            <CraneBoom />
          </svg>
          {plans.map((plan, index) => (
            <ScanTag key={index} plan={plan} />
          ))}
        </div>
        <Manifest />
      </m.div>
    </LazyMotion>
  );
}
