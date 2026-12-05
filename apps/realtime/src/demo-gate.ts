export type DemoGateResult = { ok: true } | { ok: false; reason: string };

export class DemoGate {
  private counts = new Map<string, number>();
  constructor(private opts: { maxSessionsPerDay: number }) {}

  private key(kind: "ip" | "client", id: string, day: string) {
    return `${kind}:${id}:${day}`;
  }

  check(input: { ip: string; demoClientId: string; day: string }): DemoGateResult {
    const ipCount = this.counts.get(this.key("ip", input.ip, input.day)) ?? 0;
    const clientCount =
      this.counts.get(this.key("client", input.demoClientId, input.day)) ?? 0;
    if (ipCount >= this.opts.maxSessionsPerDay || clientCount >= this.opts.maxSessionsPerDay) {
      return { ok: false, reason: "daily_quota_exceeded" };
    }
    return { ok: true };
  }

  recordSessionStart(input: { ip: string; demoClientId: string; day: string }): void {
    for (const [kind, id] of [
      ["ip", input.ip],
      ["client", input.demoClientId],
    ] as const) {
      const k = this.key(kind, id, input.day);
      this.counts.set(k, (this.counts.get(k) ?? 0) + 1);
    }
  }
}
