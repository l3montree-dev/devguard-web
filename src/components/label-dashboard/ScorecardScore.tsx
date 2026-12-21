// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { scoreToText } from "@/components/common/OpenSsfScore";
import { Badge } from "@/components/ui/badge";
import KpiCard from "./KpiCard";
import Meter from "./Meter";
import type { FunctionComponent } from "react";

interface Props {
  averageScore: number;
  footnote: string;
  className?: string;
}

const ScorecardScore: FunctionComponent<Props> = ({
  averageScore,
  footnote,
  className,
}) => {
  const hasData = averageScore > 0;
  const rating = scoreToText(averageScore);

  return (
    <KpiCard
      className={className}
      title="OpenSSF Scorecard"
      description={`Average scorecard score of the dependencies which have one, ${footnote}`}
      value={averageScore.toFixed(1)}
      trend={<Badge variant="secondary">{rating}</Badge>}
      emptyText={hasData ? undefined : "No scorecard data"}
    >
      <div className="mt-4">
        <Meter
          ratio={averageScore / 10}
          label="Average OpenSSF Scorecard score out of 10"
          ticks={[
            { at: 0, label: "0" },
            { at: 0.5, label: "5" },
            { at: 1, label: "10" },
          ]}
        />
      </div>
    </KpiCard>
  );
};

export default ScorecardScore;
