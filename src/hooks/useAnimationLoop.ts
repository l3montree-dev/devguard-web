// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";

export function useAnimationLoop<T extends Element>() {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { margin: "-60px" });
  const reduce = useReducedMotion();
  const state = reduce ? "done" : inView ? "play" : "idle";
  return { ref, state };
}
