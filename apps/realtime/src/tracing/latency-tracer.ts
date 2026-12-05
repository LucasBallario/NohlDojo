export class LatencyTracer {
  private events: Array<{ stage: string; atMs: number; meta?: Record<string, unknown> }> = [];

  mark(stage: string, atMs = Date.now(), meta?: Record<string, unknown>): void {
    this.events.push({ stage, atMs, meta });
  }

  stages(): string[] {
    return this.events.map((e) => e.stage);
  }

  snapshot() {
    return [...this.events];
  }
}
