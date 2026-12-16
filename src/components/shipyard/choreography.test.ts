// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { TRACKS } from "./choreography";
import { Track } from "./timeline";

const { cycle, rest, loads, ...scene } = TRACKS;

const tracks: [string, Track<unknown>][] = [
  ...Object.entries(scene),
  ...loads.flatMap((load, index) =>
    Object.entries(load).map(([name, track]): [string, unknown] => [
      `${index}:${load.cargo.name}.${name}`,
      track,
    ]),
  ),
].filter(
  (entry): entry is [string, Track<unknown>] => entry[1] instanceof Track,
);

describe("shipyard choreography", () => {
  it("rests before the ship sails", () => {
    expect(rest).toBeLessThan(cycle);
  });

  it.each(tracks)("%s loops without a jump", (_, track) => {
    const { values } = track.keyframes(cycle);
    expect(values[values.length - 1]).toEqual(values[0]);
  });

  it.each(tracks)("%s has valid keyframe timing", (_, track) => {
    const { values, times, ease } = track.keyframes(cycle);
    expect(times[0]).toBe(0);
    expect(times[times.length - 1]).toBe(1);
    expect(ease).toHaveLength(values.length - 1);
    times.slice(1).forEach((time, index) => {
      expect(time).toBeGreaterThan(times[index]);
    });
  });
});
