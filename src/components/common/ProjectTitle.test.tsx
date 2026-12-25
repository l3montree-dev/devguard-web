// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { render, screen } from "@testing-library/react";

import type { ProjectDTO } from "@/types/dto";
import ProjectTitle from "./ProjectTitle";

let mockProject: ProjectDTO;

jest.mock("../../hooks/useActiveProject", () => ({
  useActiveProject: () => mockProject,
}));
jest.mock("../../hooks/useActiveOrg", () => ({
  useActiveOrg: () => ({ slug: "org", name: "Org" }),
}));

const nested = (...names: string[]): ProjectDTO =>
  names.reduce<ProjectDTO | null>(
    (parent, name) =>
      ({
        id: name,
        name,
        slug: name,
        type: "default",
        parent,
        parentId: parent?.id ?? null,
      }) as ProjectDTO,
    null,
  )!;

const shownNames = () =>
  screen.getAllByRole("link").map((link) => link.getAttribute("title"));

describe("ProjectTitle", () => {
  it("shows a group with up to two subgroups in full", () => {
    mockProject = nested("group", "sub1", "sub2");
    render(<ProjectTitle />);

    expect(shownNames()).toEqual(["group", "sub1", "sub2"]);
    expect(screen.queryByText("...")).not.toBeInTheDocument();
  });

  it("collapses deeper hierarchies to the group and its last two subgroups", () => {
    mockProject = nested("group", "sub1", "sub2", "sub3", "sub4");
    const { container } = render(<ProjectTitle />);

    expect(shownNames()).toEqual(["group", "sub3", "sub4"]);
    expect(screen.getByText("...")).toHaveAttribute("title", "sub1 / sub2");
    expect(container).toHaveTextContent(
      "groupGroup/.../sub3Sub-Group/sub4Sub-Group",
    );
  });
});
