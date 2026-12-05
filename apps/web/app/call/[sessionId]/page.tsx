import { Suspense } from "react";
import { CallClient } from "./CallClient";

export default async function CallPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return (
    <Suspense fallback={<p>Connecting…</p>}>
      <CallClient sessionId={sessionId} />
    </Suspense>
  );
}
