// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { FunctionComponent } from "react";
import KpiCard from "@/components/label-dashboard/KpiCard";
import Meter from "@/components/label-dashboard/Meter";
import { getHumanReadableDuration } from "@/utils/common";

interface Props {
  averageAge: number | undefined;
  footnote: string;
  className?: string;
}

const MAX_YEARS = 10;
const SECONDS_PER_YEAR = 365.25 * 24 * 60 * 60;

const DependencyAge: FunctionComponent<Props> = ({
  averageAge,
  footnote,
  className,
}) => {
  const age = averageAge ?? 0;
  const { duration, type } = getHumanReadableDuration(age);

  return (
    <KpiCard
      className={className}
      title="Dependency age"
      description={`Average age of the dependencies by publish date, ${footnote}`}
      value={`${duration} ${type}`}
    >
      <div className="mt-4">
        <Meter
          ratio={age / SECONDS_PER_YEAR / MAX_YEARS}
          label="Average dependency age, up to 10 years"
          ticks={[
            { at: 0, label: "0" },
            { at: 0.5, label: "5y" },
            { at: 1, label: "10y+" },
          ]}
        />
      </div>
    </KpiCard>
  );
};

export default DependencyAge;
