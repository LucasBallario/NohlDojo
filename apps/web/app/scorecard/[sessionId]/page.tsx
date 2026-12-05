"use client";

import { useEffect, useState } from "react";
import type { Scorecard } from "@nohl-dojo/shared";
import { fetchScorecard } from "@/lib/api";
import { ScorecardView } from "@/components/ScorecardView";

export default function ScorecardPage({ params }: { params: { sessionId: string } }) {
  const sessionId = params.sessionId;
  const [scorecard, setScorecard] = useState<Scorecard | null>(null);

  useEffect(() => {
    void fetchScorecard(sessionId).then(setScorecard);
  }, [sessionId]);

  if (!scorecard) return <p>Loading scorecard…</p>;
  return <ScorecardView scorecard={scorecard} />;
}
