// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { fireEvent, render, screen } from "@testing-library/react";

import type { AssetPipeline } from "@/types/view/assetPipeline";
import AssetPipelineStatus from "./AssetPipelineStatus";

let mockPipeline: AssetPipeline | undefined;
const mockMutatePipeline = jest.fn();

jest.mock("@/hooks/useApiQuery", () => ({
  useApiQueryWithTransformer: () => ({
    data: mockPipeline,
    mutate: mockMutatePipeline,
  }),
}));
jest.mock("@/hooks/useAssetScope", () => ({ useAssetScope: () => ({}) }));

const idle = (lastFinishedJobId: number | null): AssetPipeline => ({
  running: false,
  lastFinishedJobId,
  steps: [],
});
const running: AssetPipeline = {
  running: true,
  lastFinishedJobId: 12,
  steps: [
    {
      name: "SyncTickets",
      state: "running",
      startedAt: "2026-12-01T10:00:00Z",
      finishedAt: null,
    },
    {
      name: "CollectStats",
      state: "waiting",
      startedAt: null,
      finishedAt: null,
    },
  ],
};

describe("AssetPipelineStatus", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("stays hidden for jobs which finished before the layout was loaded", () => {
    mockPipeline = idle(12);
    const { container } = render(
      <AssetPipelineStatus layoutPipeline={idle(12)} />,
    );
    expect(container.innerHTML).toBe("");
  });

  it("shows the steps while running and offers a reload afterwards", () => {
    mockPipeline = running;
    const { rerender, container } = render(
      <AssetPipelineStatus layoutPipeline={running} />,
    );
    fireEvent.click(screen.getByText("Background jobs running"));
    expect(screen.getByText("Sync tickets")).toBeTruthy();
    expect(screen.getByText("waiting")).toBeTruthy();

    mockPipeline = idle(10);
    rerender(<AssetPipelineStatus layoutPipeline={running} />);
    expect(screen.getByText(/Click to reload/)).toBeTruthy();

    const refreshed = idle(10);
    rerender(<AssetPipelineStatus layoutPipeline={refreshed} />);
    expect(mockMutatePipeline).toHaveBeenLastCalledWith(refreshed, {
      revalidate: false,
    });
    expect(container.innerHTML).toBe("");
  });

  it("offers a reload for the first job of an asset", () => {
    mockPipeline = idle(1);
    render(<AssetPipelineStatus layoutPipeline={idle(null)} />);
    expect(screen.getByText(/Click to reload/)).toBeTruthy();
  });

  it("stays quiet if the layout could not load the status", () => {
    mockPipeline = idle(10);
    const { container } = render(<AssetPipelineStatus layoutPipeline={null} />);
    expect(container.innerHTML).toBe("");
  });
});
