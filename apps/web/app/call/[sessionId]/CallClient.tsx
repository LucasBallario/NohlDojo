"use client";

import { useSearchParams } from "next/navigation";
import { LiveCall } from "@/components/LiveCall";

export function CallClient({ sessionId }: { sessionId: string }) {
  const search = useSearchParams();
  const wsPath = search.get("ws") ?? `/ws/sessions/${sessionId}`;
  return <LiveCall sessionId={sessionId} wsPath={wsPath} />;
}
