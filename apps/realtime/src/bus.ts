import { EventEmitter } from "node:events";

type BusMessage = { type: string; [k: string]: unknown };

class TypedBus {
  private ee = new EventEmitter();
  on(event: "message", handler: (m: BusMessage) => void): void {
    this.ee.on(event, handler);
  }
  emit(event: "message", message: BusMessage): void {
    this.ee.emit(event, message);
  }
}

export function createSessionBuses() {
  const prospectBus = new TypedBus();
  const coachBus = new TypedBus();
  const uiBus = new TypedBus();
  let coachForwarded = false;

  return {
    prospectBus,
    coachBus,
    uiBus,
    forwardCoachToUi() {
      if (coachForwarded) return;
      coachForwarded = true;
      coachBus.on("message", (m) => {
        if (m.type.startsWith("coach.")) uiBus.emit("message", m);
      });
    },
    unsafeBridgeCoachToProspect() {
      throw new Error("Invariant: coach must never bridge to prospect bus");
    },
  };
}
