// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { Easing, Variants } from "motion/react";

interface Key<T> {
  at: number;
  value: T;
  ease: Easing;
}

interface Keyframes<T> {
  values: T[];
  times: number[];
  ease: Easing[];
}

export class Track<T = number> {
  private keys: Key<T>[];

  constructor(initial: T) {
    this.keys = [{ at: 0, value: initial, ease: "linear" }];
  }

  get value(): T {
    return this.keys[this.keys.length - 1].value;
  }

  to(start: number, end: number, value: T, ease: Easing = "easeInOut") {
    const last = this.keys[this.keys.length - 1];
    if (start < last.at || end <= start) {
      throw new Error(
        `Track keys must not overlap: ${start}–${end} after ${last.at}`,
      );
    }
    if (start > last.at) {
      this.keys.push({ at: start, value: last.value, ease: "linear" });
    }
    this.keys.push({ at: end, value, ease });
  }

  map<U>(convert: (value: T) => U): Track<U> {
    const mapped = new Track<U>(convert(this.keys[0].value));
    mapped.keys = this.keys.map((key) => ({
      ...key,
      value: convert(key.value),
    }));
    return mapped;
  }

  keyframes(cycle: number): Keyframes<T> {
    const keys = [...this.keys];
    if (keys[keys.length - 1].at < cycle) {
      keys.push({ at: cycle, value: this.value, ease: "linear" });
    }
    return {
      values: keys.map((key) => key.value),
      times: keys.map((key) => key.at / cycle),
      ease: keys.slice(1).map((key) => key.ease),
    };
  }

  valueAt(time: number): T {
    let value = this.keys[0].value;
    for (const key of this.keys) {
      if (key.at > time) break;
      value = key.value;
    }
    return value;
  }
}

export function loopVariants(
  channels: Record<string, Track>,
  cycle: number,
  rest: number,
): Variants {
  const idle: Record<string, number> = {};
  const done: Record<string, number> = {};
  const play: Record<string, number[]> = {};
  const transition: Record<string, object> = {};

  for (const [property, track] of Object.entries(channels)) {
    const frames = track.keyframes(cycle);
    idle[property] = frames.values[0];
    done[property] = track.valueAt(rest);
    play[property] = frames.values;
    transition[property] = {
      duration: cycle,
      times: frames.times,
      ease: frames.ease,
      repeat: Infinity,
    };
  }

  return {
    idle: { ...idle, transition: { duration: 0 } },
    done: { ...done, transition: { duration: 0 } },
    play: { ...play, transition },
  };
}
