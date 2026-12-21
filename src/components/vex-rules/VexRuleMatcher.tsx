// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import DependencyPath from "@/components/common/DependencyPath";
import { memo, type FunctionComponent } from "react";
import { pathPatternOf } from "./vexRuleParser";

const VexRuleMatcher: FunctionComponent<{ celExpression: string }> = ({
  celExpression,
}) => {
  const path = pathPatternOf(celExpression);
  return path?.length ? (
    <DependencyPath path={path} collapsed />
  ) : (
    <code className="line-clamp-1 break-all text-xs">{celExpression}</code>
  );
};

export default memo(VexRuleMatcher);
